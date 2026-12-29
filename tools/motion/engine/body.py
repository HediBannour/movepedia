"""Turns a described pose (hips, trunk, feet, hands) into joint matrices.

Limbs are solved with two-bone inverse kinematics from the measured joint centres of the body.
"""
import math
import numpy as np
from rig import Rig

V = lambda *a: np.array(a, float)
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)

def length(v): return math.sqrt(v @ v)
def unit(v): return v / math.sqrt(v @ v)
def cross(a, b):
    """np.cross for two vectors, ten times as fast."""
    x, y, z = a.tolist(); u, v, w = b.tolist(); return np.array((y * w - z * v, z * u - x * w, x * v - y * u))

def rot(axis, deg):
    x, y, z = unit(np.asarray(axis, float)).tolist(); t = math.radians(deg); s, c = math.sin(t), math.cos(t); d = 1 - c
    return np.array(((c + x * x * d, x * y * d - z * s, x * z * d + y * s), (y * x * d + z * s, c + y * y * d, y * z * d - x * s), (z * x * d - y * s, z * y * d + x * s, c + z * z * d)))

pitch = lambda d: rot(X, d)    # positive leans forward
yaw = lambda d: rot(Y, d)
roll = lambda d: rot(Z, d)

def basis(axis, front):
    """Columns: axis, the part of front square to it, and the third."""
    (x, y, z), (u, v, w) = axis.tolist(), front.tolist(); n = math.sqrt(x * x + y * y + z * z); x /= n; y /= n; z /= n
    t = u * x + v * y + w * z; u -= t * x; v -= t * y; w -= t * z; n = math.sqrt(u * u + v * v + w * w); u /= n; v /= n; w /= n
    return np.array(((x, u, y * w - z * v), (y, v, z * u - x * w), (z, w, x * v - y * u)))

def turn(a0, f0, a1, f1):
    return basis(a1, f1) @ basis(a0, f0).T

def two_bone(a, c, la, lb, pole):
    """Middle joint between a and c. Returns it, and how far c is out of reach."""
    (a0, a1, a2), (c0, c1, c2), (p0, p1, p2) = a.tolist(), c.tolist(), pole.tolist()      # plain numbers: this runs millions of times
    d0, d1, d2 = c0 - a0, c1 - a1, c2 - a2; n = math.sqrt(d0 * d0 + d1 * d1 + d2 * d2); reach = min(n, (la + lb) * .9995); d0 /= n; d1 /= n; d2 /= n
    x = (la * la - lb * lb + reach * reach) / (2 * reach)
    r = math.sqrt(max(0, la * la - x * x))
    t = p0 * d0 + p1 * d1 + p2 * d2; p0 -= t * d0; p1 -= t * d1; p2 -= t * d2; r /= math.sqrt(p0 * p0 + p1 * p1 + p2 * p2)
    return np.array((a0 + d0 * x + p0 * r, a1 + d1 * x + p1 * r, a2 + d2 * x + p2 * r)), n - reach

# Joint centres that the player does not need, measured on the meshes.
CENTRES = {
    'male': dict(hip=(.092, .955, -.015), knee=(.126, .53, -.045), ankle=(.145, .085, -.066), waist=(0, 1.10, -.02), neck=(0, 1.525, -.055)),
    'female': dict(hip=(.082, .90, -.022), knee=(.089, .505, -.038), ankle=(.105, .08, -.048), waist=(0, 1.035, -.015), neck=(0, 1.425, -.068)),
}
# Share of body mass and centre along the segment (Winter, Biomechanics and Motor Control).
MASS = dict(trunk=.497, head=.081, upper=.028, fore=.022, thigh=.100, shin=.0465, foot=.0145)

class Body:
    def __init__(self, rig: Rig):
        self.rig, self.h, self.sex = rig, rig.h, rig.sex
        c = CENTRES[rig.sex]; self.p = p = dict(rig.at)
        for s, k in ((-1, 'L'), (1, 'R')):
            for n in ('hip', 'knee', 'ankle'):
                p[n + k] = V(s * c[n][0], c[n][1], c[n][2])
        p['waist'], p['neck'] = V(*c['waist']), V(*c['neck'])
        p['hips'] = (p['hipL'] + p['hipR']) / 2
        d = lambda a, b: np.linalg.norm(p[a] - p[b])
        self.thigh, self.shin = d('hipR', 'kneeR'), d('kneeR', 'ankleR')
        self.upper, self.fore = d('shoulderR', 'elbowR'), d('elbowR', 'wristR')
        self.grip = {k: p['grip' + k] - p['wrist' + k] for k in 'LR'}
        self.arm = self.upper + self.fore
        foot = rig.rest[rig.weight[:, rig.joints.index('footR')] > .5]
        self.toe, self.heel = foot[:, 2].max(), foot[:, 2].min()
        self.ball = V(0, .0, self.heel + .74 * (self.toe - self.heel))

    def solve(self, pose):
        """
        pose: hips (point between the hip joints), pelvis, chest, head: rotations from standing
              feet[k]: (ankle, rotation, direction of the knee)
              hands[k]: (grip, rotation from the resting hand, direction of the elbow) - grip is the middle of the fist
              shoulders[k]: shift of the shoulder in the axes of the chest
        """
        p, J, w = self.p, self.rig.joints, {}
        if not hasattr(self, 'still'):      # what never changes: the number of every joint, and the axes of every bone at rest
            self.number = {n: i for i, n in enumerate(J)}; self.still = {(a + k): basis(p[c + k] - p[b + k], Z).T for k in 'LR' for a, b, c in (('thigh', 'hip', 'knee'), ('shin', 'knee', 'ankle'), ('upper', 'shoulder', 'elbow'), ('fore', 'elbow', 'wrist'))}
            self.fingers = {k: [i for i, n in enumerate(J) if n.startswith('gripFingers') and n.endswith(k)] for k in 'LR'}
        number, still = self.number, self.still; M = np.zeros((len(J), 3, 4)); slack = 0
        def put(name, R, rest, world):
            m = M[number[name]]; m[:, :3] = R; m[:, 3] = world - R @ rest
        P, C = pose['pelvis'], pose['chest']; H = pose.get('head', C)
        hips = pose['hips']
        put('pelvis', P, p['hips'], hips)
        w['waist'] = hips + P @ (p['waist'] - p['hips'])
        put('chest', C, p['waist'], w['waist'])
        w['neck'] = w['waist'] + C @ (p['neck'] - p['waist'])
        put('head', H, p['neck'], w['neck']); w['hips'] = hips
        for k in 'LR':
            hip = w['hip' + k] = hips + P @ (p['hip' + k] - p['hips'])
            ankle, F, pole = pose['feet'][k]
            knee, s = two_bone(hip, ankle, self.thigh, self.shin, pole); slack = max(slack, s)
            if s > 0: ankle = knee + unit(ankle - knee) * self.shin
            w['knee' + k], w['ankle' + k] = knee, ankle
            # The kneecap looks along the pole, also when the leg is straight.
            for n, a, b in (('thigh', 'hip', 'knee'), ('shin', 'knee', 'ankle')):
                bone = w[b + k] - w[a + k]
                R = basis(bone, cross(cross(ankle - hip, pole), bone)) @ still[n + k]
                put(n + k, R, p[a + k], w[a + k])
            put('foot' + k, F, p['ankle' + k], ankle)
            sh = w['shoulder' + k] = w['waist'] + C @ (p['shoulder' + k] - p['waist'] + pose.get('shoulders', {}).get(k, 0))
            grip, Q, pole = pose['hands'][k]
            if pose.get('swing', {}).get(k): pole = rot(unit(grip - sh), pose['swing'][k]) @ unit(pole)
            if callable(Q):  # a hand that follows the forearm around a bar
                q, axis = None, pose['along'][k] if k in pose.get('along', ()) else unit(grip - sh)
                for _ in range(12):
                    old, q = q, Q(axis)
                    if q is old: break      # it does not follow at all
                    wrist = grip - q @ self.grip[k]; elbow, s = two_bone(sh, wrist, self.upper, self.fore, pole); axis, was = unit(wrist - elbow), axis
                    if abs(axis - was).max() < 1e-7: break
                Q = q
            wrist = grip - Q @ self.grip[k]
            elbow, s = two_bone(sh, wrist, self.upper, self.fore, pole); slack = max(slack, s)
            if s > 0: wrist = elbow + unit(wrist - elbow) * self.fore; grip = wrist + Q @ self.grip[k]
            w['elbow' + k], w['wrist' + k], w['grip' + k] = elbow, wrist, grip
            front = -pole
            fa = p['wrist' + k] - p['elbow' + k]
            hinge = cross(wrist - sh, front); U = basis(elbow - sh, cross(hinge, elbow - sh)) @ still['upper' + k]
            put('upper' + k, U, p['shoulder' + k], sh)
            F0 = basis(wrist - elbow, cross(hinge, wrist - elbow)) @ still['fore' + k]
            # Turn of the hand about the forearm, spread along it.
            a = unit(fa); twist = turned_about(F0.T @ Q, a)
            if k == 'L': twist = -twist           # from palm up (0) over the thumb in front to palm down (180)
            twist = (twist + 60) % 360 - 60; w['twist' + k] = twist
            if k == 'L': twist = -twist
            for i, share in enumerate((.12, .5, .85)):
                put(f'fore{i}{k}', F0 @ rot(a, twist * share), p['elbow' + k], elbow)
            G = M[number['grip' + k]]; G[:, :3] = Q @ p['gripR' + k]; G[:, 3] = grip
            for i in self.fingers[k]: M[i] = G
        w['slack'] = slack
        return M, w

    def arm_at(self, k, sh, grip, Q, pole):
        """Elbow, bend of the wrist and turn of the forearm for one direction of the elbow, without the rest of the body."""
        q, axis, p = None, unit(grip - sh), self.p
        for _ in range(8 if callable(Q) else 1):
            old, q = q, Q(axis) if callable(Q) else Q
            if q is old: break
            wrist = grip - q @ self.grip[k]; elbow, _s = two_bone(sh, wrist, self.upper, self.fore, pole); axis = unit(wrist - elbow)
        fa = p['wrist' + k] - p['elbow' + k]; twist = turned_about(turn(fa, Z, wrist - elbow, cross(cross(wrist - sh, -pole), wrist - elbow)).T @ q, unit(fa)); twist = -twist if k == 'L' else twist
        return elbow, float(np.degrees(np.arccos(np.clip(axis @ unit(q @ self.grip[k]), -1, 1)))), (twist + 90) % 360 - 90

    def com(self, w, load=(), mass=0.):
        """Centre of mass, with extra loads [(share of body mass, point)]."""
        pts = [(MASS['trunk'], .45 * w['hips'] + .55 * w['neck']), (MASS['head'], w['neck'] + unit(w['neck'] - w['waist']) * .12)]
        for k in 'LR':
            for m, a, b, t in (('upper', 'shoulder', 'elbow', .44), ('fore', 'elbow', 'grip', .6), ('thigh', 'hip', 'knee', .43), ('shin', 'knee', 'ankle', .43)):
                pts.append((MASS[m], w[a + k] * (1 - t) + w[b + k] * t))
            pts.append((MASS['foot'], w['ankle' + k] + V(0, -.05, .06)))
        pts += list(load)
        return sum(m * p for m, p in pts) / sum(m for m, _ in pts)

    def stand(self, k, R, toe, x):
        """Ankle for a turned foot that touches the floor, with the tip of the toes at depth `toe`."""
        rest = self.rig.rest; J = self.rig.joints
        if not hasattr(self, 'soles'): self.soles = {s: rest[rest[:, 1].argsort()][:0] for s in 'LR'}
        if not len(self.soles[k]):
            m = self.rig.weight[:, J.index('foot' + k)] > .45; self.soles[k] = rest[m] - self.p['ankle' + k]
        q = self.soles[k] @ R.T; tip = q[self.soles[k][:, 2] > self.soles[k][:, 2].max() - .012].mean(0)
        return V(x, -q[:, 1].min(), toe - tip[2])

    def lay(self, k, R, x, z):
        """Middle of an open hand that rests on the floor."""
        if not hasattr(self, 'palms'): self.palms = {}
        if k not in self.palms:
            m = self.rig.weight[:, self.rig.joints.index('grip' + k)] > .9; self.palms[k] = self.rig.rest[m] - self.p['grip' + k]
        q = self.palms[k] @ R[1]; return V(x, -np.sort(q)[int(len(q) * .02)], z)

    def balance(self, pose, z, load=lambda w: ()):
        """Moves the hips forwards or back until the centre of mass is above z."""
        for _ in range(25):
            M, w = self.solve(pose)
            e = self.com(w, load(w))[2] - z
            if abs(e) < 1e-4: break
            pose['hips'] = pose['hips'] - V(0, 0, 1.2 * e)
        return self.solve(pose)

def turned_about(R, a):
    """How far a rotation turns about the axis a, in degrees, whatever it bends besides. Also right for a palm that is turned exactly half round."""
    (a0, b0, c0), (a1, b1, c1), (a2, b2, c2) = R.tolist(); t = a0 + b1 + c2
    if t > 0: s = 2 * math.sqrt(t + 1); w, x, y, z = s / 4, (b2 - c1) / s, (c0 - a2) / s, (a1 - b0) / s
    elif a0 > b1 and a0 > c2: s = 2 * math.sqrt(1 + a0 - b1 - c2); w, x, y, z = (b2 - c1) / s, s / 4, (b0 + a1) / s, (c0 + a2) / s
    elif b1 > c2: s = 2 * math.sqrt(1 + b1 - a0 - c2); w, x, y, z = (c0 - a2) / s, (b0 + a1) / s, s / 4, (c1 + b2) / s
    else: s = 2 * math.sqrt(1 + c2 - a0 - b1); w, x, y, z = (a1 - b0) / s, (c0 + a2) / s, (c1 + b2) / s, s / 4
    return math.degrees(2 * math.atan2(x * a[0] + y * a[1] + z * a[2], w))

def around(k, bar, body, elbow=None):
    """Hand on a bar. At rest the palms look forwards and the thumbs outwards. `bar` is where the thumb end of the bar points.
    The hand keeps the bar square across the palm and otherwise follows the forearm. elbow: where the elbow points. A bar that runs nearly along the forearm, like a club
    that is held out in front, leaves the way of the knuckles open: then they look to the side of the elbow, and away from it if the thumb end points back."""
    R0 = body.p['gripR' + k]; along0, thumb0 = R0[:, 1], X * (-1 if k == 'L' else 1)
    thumb0 = unit(thumb0 - along0 * (thumb0 @ along0)); bar = unit(np.asarray(bar, float))
    rest = np.array((along0, thumb0, cross(along0, thumb0))); u, v, w = bar.tolist(); side = None
    if elbow is not None: side = elbow - bar * (elbow @ bar); far = length(side); side = (side / far).tolist() if far > .05 else None
    def q(axis):
        x, y, z = axis.tolist(); t = x * u + y * v + z * w; x -= t * u; y -= t * v; z -= t * w; n = math.sqrt(x * x + y * y + z * z)
        if n < .45 and side: more = math.copysign(.45 - n, t); x += side[0] * more; y += side[1] * more; z += side[2] * more; n = math.sqrt(x * x + y * y + z * z)
        x /= n; y /= n; z /= n
        return np.array(((x, u, y * w - z * v), (y, v, z * u - x * w), (z, w, x * v - y * u))) @ rest
    return q

def ease(t):
    t = np.clip(t, 0, 1); return t ** 3 * (10 - 15 * t + 6 * t * t)

def track(t, keys):
    """Smooth value through (time, value) keys, standing still at each of them."""
    for (a, x), (b, y) in zip(keys, keys[1:]):
        if a <= t <= b: return x + (np.asarray(y, float) - x) * ease((t - a) / (b - a)) if b > a else np.asarray(y, float)
    return np.asarray(keys[-1][1], float)
