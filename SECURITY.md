# Security

## Report a weakness

Please do not open a public issue. Use **Security › Report a vulnerability** on the GitHub page of this repository: only the maintainers can read it. Say what you did, what happened, and what somebody could do with it.

You will get an answer within seven days. If the weakness is real, it is corrected first and described in public afterwards, with your name if you wish. There is no reward: this project has no money.

Please do not try anything on other people's accounts, do not read or erase data that is not yours, and do not overload the service.

## A page that could hurt somebody

A wrong instruction can injure a person. Use the button "Report a danger" on the page itself: a warning appears on the page at once, and somebody examines it within seven days.

## What the site holds

- Without an account, nothing that you do leaves your device, except the feedback you choose to send, the message you type to the assistant, and totals that name nobody.
- An account is a random number. There is no name, no address and no password: a passkey stays on your device, and only fingerprints of the session and of the recovery code are kept.
- The whole server is in [`apps/api`](apps/api). Its tests include attacks: another site that sends requests, passkeys used twice, limits reached by many addresses.

## What is protected, and how we know

Each line is held by a test that runs before every publication. The tests are in [`apps/api/test`](apps/api/test), [`packages/coach/test`](packages/coach/test) and [`e2e`](e2e).

| What somebody could try | What stops it |
|---|---|
| Make your browser act from another site | Every request that changes something must come from our own address and be JSON; the cookies are `__Host-`, `HttpOnly`, `Secure` and `SameSite=Strict` |
| Use a passkey twice, or one made for another site | A ceremony works once, for five minutes, in the browser that began it, for the purpose that it was begun for |
| Guess a recovery code | Ten tries a day for one address and 600 for everybody, against 26 signs drawn at random. A new code replaces the one that was used, which stops a quarter of an hour later, in case the network stopped before the new one arrived |
| Read or erase the data of another account | Every question to the database names the account of the session; the tests try with two accounts |
| Receive the log of the person who used this computer before | The device remembers which account its documents come from. When another account opens, nothing is sent before a person has chosen |
| Send thousands of requests | A limit each minute before the database is touched, then a limit each day for one address and one for everybody. A home with IPv6 counts as one address, and the network around it has its own limit. A refusal writes nothing |
| Close the site by using up what is free in a day | Pages, films and data are files: they never stop. A test adds up what every daily limit costs when it is used to its end: less than 80 % of what the database allows |
| Fill the database | The size of a message is measured while it arrives; an account holds a limited number of documents |
| Put a script in a page | Each page lists the fingerprints of its own scripts and the browser refuses any other; what people write is shown as text; a translation that contains code stops the build |
| Make the assistant say something dangerous | It only fills fixed boxes, checked by rules that do not use an AI; a word about pain, illness, pregnancy or a child stops before the AI is asked |
| Learn who visits | No address and no browser is written. The fingerprint used for the limits is made with a secret that is erased every night |
| Slip bad code into what we use | Versions are fixed in one file, the actions of GitHub are fixed by their content, licences and known weaknesses are checked, and new packages wait before they are accepted |
| Send a contribution that attacks the checks | The checks of a contribution run with no secret, may write nothing, and their machine is thrown away. The lines of a movement that do more than describe it are listed for the person who reads it |

What is **not** covered:

- Somebody determined, with many addresses, can use up the limits of a day. Accounts, votes, feedback and the assistant then answer that they are full until midnight UTC. A danger can still be reported in an issue of the repository.
- Nobody from outside has tested the site yet. If this is your profession, your help is welcome.
