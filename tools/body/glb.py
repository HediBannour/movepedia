import json, struct
import numpy as np
TYPES = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
class Glb:
    def __init__(self, path):
        raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; self.g = json.loads(raw[20:20 + n]); self.bin = raw[28 + n:]
    def acc(self, i):
        a = self.g['accessors'][i]; v = self.g['bufferViews'][a['bufferView']]; t = np.dtype(TYPES[a['componentType']]); k = SIZE[a['type']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0); stride = v.get('byteStride', 0) or t.itemsize * k
        if stride == t.itemsize * k: x = np.frombuffer(self.bin, t, a['count'] * k, off).reshape(-1, k)
        else: x = np.stack([np.frombuffer(self.bin, t, k, off + stride * j) for j in range(a['count'])])
        if a.get('normalized'): x = x / np.iinfo(t).max
        return x[:, 0] if k == 1 else x
