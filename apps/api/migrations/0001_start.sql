-- What people send without an account. No address, no name, no browser.
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  -- 'page' is a proposed exercise: its text is JSON.
  kind TEXT NOT NULL CHECK (kind IN ('danger', 'error', 'idea', 'missing', 'other', 'page')),
  about TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  language TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'open', 'done', 'refused')),
  reply TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  changed INTEGER NOT NULL
) STRICT;
CREATE INDEX feedback_danger ON feedback (created) WHERE kind = 'danger' AND status IN ('new', 'open') AND about <> '';
CREATE INDEX feedback_status ON feedback (status, created);

-- An account is a number and nothing else.
CREATE TABLE account (
  id TEXT PRIMARY KEY,
  recovery TEXT NOT NULL UNIQUE,
  -- The code before this one still works for some minutes: the answer that carried the new one may have been lost on its way.
  old TEXT,
  old_until INTEGER NOT NULL DEFAULT 0,
  rev INTEGER NOT NULL DEFAULT 0,
  -- What it holds, kept up to date by each writing: adding it up again would read every document each time.
  docs INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  seen INTEGER NOT NULL
) STRICT;
CREATE INDEX account_old ON account (old) WHERE old IS NOT NULL;
CREATE TABLE passkey (
  id TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  key BLOB NOT NULL,
  counter INTEGER NOT NULL,
  transports TEXT NOT NULL,
  created INTEGER NOT NULL
) STRICT;
CREATE INDEX passkey_account ON passkey (account);
-- Only a fingerprint of the token is kept: this table alone opens no account.
CREATE TABLE session (
  hash TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
) STRICT;
CREATE INDEX session_account ON session (account);
CREATE TABLE challenge (
  hash TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('create', 'enter', 'add')),
  account TEXT NOT NULL DEFAULT '',
  expires INTEGER NOT NULL
) STRICT;
CREATE TABLE doc (
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  kind TEXT NOT NULL,
  data TEXT NOT NULL,
  changed INTEGER NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  rev INTEGER NOT NULL,
  PRIMARY KEY (account, id)
) STRICT, WITHOUT ROWID;
CREATE INDEX doc_rev ON doc (account, rev);
CREATE INDEX doc_gone ON doc (changed) WHERE deleted = 1;
CREATE TABLE vote (
  idea TEXT NOT NULL,
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  PRIMARY KEY (idea, account)
) STRICT, WITHOUT ROWID;
CREATE INDEX vote_account ON vote (account);
-- The totals, written in the same step as each vote: showing them must not count every vote again.
CREATE TABLE tally (idea TEXT PRIMARY KEY, n INTEGER NOT NULL) STRICT, WITHOUT ROWID;

-- Limits. `who` is a fingerprint made with a secret that is thrown away the next day.
CREATE TABLE secret (day TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
CREATE TABLE quota (
  day TEXT NOT NULL,
  what TEXT NOT NULL,
  who TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, what, who)
) STRICT, WITHOUT ROWID;

-- Totals for a day. Nothing here says who came.
CREATE TABLE visits (day TEXT NOT NULL, page TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, page)) STRICT, WITHOUT ROWID;
CREATE TABLE faults (day TEXT NOT NULL, message TEXT NOT NULL, page TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, message, page)) STRICT, WITHOUT ROWID;
