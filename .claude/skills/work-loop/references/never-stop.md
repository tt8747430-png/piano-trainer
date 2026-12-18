# What never ends a loop's turn

Only "stop" ends a loop. For each case below, write one line, then make the next tool call.

| It looks like an ending                                                                    | Do this instead                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A message's asks are finished, or "fix X and continue in loop"                             | Put the asks at the front of the queue. Write one line per done item, then take the next item                                                                                                                                                 |
| A round, area, commit, publish or build is finished                                        | Take the next item                                                                                                                                                                                                                            |
| A skill step says "report", "STOP", "explain", "wait for the owner" or "before continuing" | Decide, fix and go on in the same turn                                                                                                                                                                                                        |
| The harness says the user hasn't heard from you                                            | Write one line, then make the next tool call                                                                                                                                                                                                  |
| A background command, shots, a build or a wakeup is running                                | Start the next item while it runs                                                                                                                                                                                                             |
| The context is full or the session is long                                                 | The session compacts itself; carry on from the plan file                                                                                                                                                                                      |
| An agent's report is pending                                                               | Its item waits. Start the next item, or a part that doesn't need the report                                                                                                                                                                   |
| You want to tell the owner everything that was done                                        | The commits, the plan and the ledger are the record. One line per item                                                                                                                                                                        |
| A publish of any kind, including a refused one, however many in a row                      | Write one line. The ledger lines stay **pending**, and the next change's publish tries again. Never work around a refused publish with another tool. If it was refused because the published boards weren't read, read them and publish again |
| Another editor has a feature the app lacks                                                 | Build it. "Not needed", "already covered" and "the notation does it" aren't reasons                                                                                                                                                           |
| A question is unanswered                                                                   | Answer it in one line inside the loop, then make the next tool call                                                                                                                                                                           |
| A handful of items are finished                                                            | That isn't a break. Take the next item                                                                                                                                                                                                        |
| A known fault is open                                                                      | It's the next item. Never write "next is …" without the tool call that starts it                                                                                                                                                              |

## The owner is away (owner, 2026-12-18)

"When you wait for a command and I don't respond, that's not a reason to stop because I may not be available.
Therefore, you can continue. You should maybe think whether you really need to ask me or not."

- An interrupted tool call is not "stop": note it, then carry on with the next step (re-run what was cut short if
  its result is needed).
- A question with no answer is not a pause: build the recommendation, say it in one line, keep going.
- Before asking at all, check the question is the owner's (security, secrets, accounts, hosting). Everything else
  is decided.
- Never set `--loop stopped` on your own; only the owner's word "stop" does.
