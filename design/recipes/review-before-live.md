# Review before it goes live

For anything AI or a person writes that shoppers will see. Working example: `src/views/admin/Copy.tsx`; the checks are in `src/engine/guardrails.ts`.

1. **NowPreview first:** what shoppers see right now, and whether it is *Live* or *Auto*.
2. **VariantCard per draft:** who wrote it, its StatusPill, its fields, its checks. Drafts that need review are open, the rest are folded.
3. **Checks run while typing.** Each says what is wrong in words, with ✓ or ✕.
4. **Two Buttons:** *Approve and go live*, and a quiet *Reject*. Approve stays disabled until every check passes, and the reason is beside it.
5. **Live copy is read-only.** *Edit as a new draft* copies it, *Take offline* pauses it.
6. **Every change of status can be taken back:** a Toast says what is true now and offers Undo. Only deleting a rejected draft asks first, with a ConfirmDialog.

**When AI writes**

- Say who wrote it: *Written by Claude*, *Edited by a person*, *From the template*.
- It starts only when someone asks, and its result is always a draft.
- It never sees a shopper's name or history.
- If it fails, what people typed stays and the page says what went wrong in a line with `role="alert"`. The template still covers the banner.

**Avoid**

- Changing live copy by typing.
- One button that both saves and publishes.
- A check that only turns red.
