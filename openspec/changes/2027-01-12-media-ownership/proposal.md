# Whose media a person sees, and a shared library

**Status:** asked for by the owner on 2026-11-28; a proposal, not built.

## Asked for
A person sees only their own media, never another person's. An administrator can upload files and open them to
everyone, and can reach anyone's library when needed.

## As it is
| Question | Today |
|---|---|
| Whose files does a person see? | Those of their own brands only. A library belongs to a brand, and a brand is seen by its owner |
| Can a person see another person's files? | No. Another brand's library answers "not found" |
| What does an administrator see? | Every brand, and so every library, with nothing recorded about it |
| Can a file be open to everyone? | No |

So the first half already holds. Two things are missing.

## Proposed
- **A shared library.** Files an administrator uploads for everyone: logos, stock pictures, templates. Every signed-in
  person sees it as a second tab, **Shared**, wherever pictures are chosen, and can use its files but not change or
  delete them. Using one copies nothing: the card points at the shared file, which cannot be deleted while in use.
- **An administrator in someone else's library is recorded.** Opening or changing the library of a brand they do not
  own writes a line in the security log (who, which brand, what). The screen says "You are viewing another person's
  library".

## To decide
Whether an administrator must give a reason before opening another person's library, or the log line is enough.
Proposed: the log line is enough.
