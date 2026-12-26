# affectUI for chat and agent feedback

Use this guide when a React app needs clearer waiting, tool activity or approval states. For a review, identify the specific point where someone loses track of a task. For implementation, replace that part first and test the whole interaction on the existing screen.

## Choose the component

| What the user needs to know | Component | What to connect |
| --- | --- | --- |
| Did my message go through? | `thinking-loader` | Show between submission and the first response. Skip it for quick updates. |
| What did the tool do? | `tool-call-card` | Pass the tool name, status, summary, arguments and result, and key each card by its call ID. Keep long payloads in the log. |
| Which source supports a statement? | `cited-answer` | Link claims to their source passages. |
| Can I approve this action? | `approval-card` | Show a single pending action where it occurs in the thread. |
| Which actions still need a decision? | `approval-gates` | For a run with multiple interruptions, group pending decisions and keep the history below. |
| Where did the run spend time? | `trace-waterfall` | Use each span's start relative to the beginning of the run, in milliseconds. |
| Which worker used the budget? | `agent-tree` or `cost-waterfall` | Build the hierarchy from parent IDs. Supply each node's own usage so child totals count once. |

When several tools run in sequence, group adjacent calls. Keep the original order of answers, approvals and tool results. A single line of plain language is enough for people who only need the outcome.

## Integrate with the existing project

1. Check React 19, the project's `components.json` aliases and the existing component style. For Next.js App Router, use `rsc: true`. affectUI components carry their own styles and work without Tailwind.
2. Read the matching item reference and check the installed props. Choose classic or clean consistently. Clean items use the `-clean` suffix in both the registry name and import path.
3. For an installation request, add the selected item with shadcn. The free loader example below uses the classic variant.

```sh
npx shadcn@latest add https://www.affectui.com/r/thinking-loader.json
```

4. Keep the app's existing composer and confirmation controls when the project lacks access to the Pro `chat-composer` or `approval-card`. For a configured Pro registry, reference `AFFECTUI_TOKEN` through the environment. Keep credentials out of source and logs.
5. Match the project theme through global `--aui-primary`, `--aui-font` and `--aui-radius` tokens. Use theme-aware values for colors. Check the dark-mode ancestor and contrast before adding more tokens.

affectUI also publishes a skill with a reference file for each item. If the user wants it, the command is `npx skills add flohoeller/affectui`. Read an item's reference before using its props.

## Worked example: a support assistant drafts an email

A support agent asks for a reply to a customer. The chat backend reports submission, streamed text and tool events. Connect the waiting indicator to the real chat status. The user sees a neutral label until the first content arrives.

```tsx
import { ThinkingLoader } from "@/components/ui/thinking-loader"

export function ReplyPending({ status }: { status: string }) {
  return status === "submitted"
    ? <ThinkingLoader phases={["Preparing a reply"]} />
    : null
}
```

Place this just after the last message. When streaming begins, show the response in place and expose Stop. Preserve the reader's position if they scroll up. Avoid announcing every arriving token.

When the assistant looks up an order, show a compact tool summary such as “Order 1482 shipped on Tuesday” only after the call returns. On failure, show the actual failure and offer retry if the operation supports it.

For an email action, show the recipient, subject and draft before requesting approval. A tool that needs approval produces an `approval-requested` part. AI SDK 6 sets this with `needsApproval` on the tool. AI SDK 7 deprecates that in favor of `toolApproval` on `generateText` or `streamText`. Wire the decision to the current tool part:

```tsx
if (part.state === "approval-requested") {
  await addToolApprovalResponse({ id: part.approval.id, approved })
}
```

Keep the decision visible. Approval authorizes the action. Show “Sent” only after the send result confirms delivery to the mail service. Disable duplicate submissions while saving a decision. If the request fails, restore the controls with a useful error. A stale poll must not reopen a decision the server already accepted.

## Review checklist

- [ ] Simulate an empty thread, a delayed response, streaming, Stop, failure and retry. The composer retains an unsent draft.
- [ ] Check approval, denial and a failed save. Each action reaches the correct backend call exactly once. The history survives refresh.
- [ ] Check a nested run against its source totals. Times and costs use the expected units. Long labels and tool output fit on narrow screens.
- [ ] Keep one animated cue per message, card or panel. Remove duplicate indicators and preserve the component's reduced-motion behavior.
- [ ] Test keyboard focus, accessible names, light and dark themes and reduced motion. Verify that each state remains understandable without animation.
- [ ] Run the project's type check and lint. Inspect the diff for demo data, stray overrides, unused helpers and credentials. In Verified mode, capture the pending, resolved and error states.
