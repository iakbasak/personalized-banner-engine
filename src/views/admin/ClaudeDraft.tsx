import { useState } from 'react'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { Skeleton } from '../../components/Skeleton'
import { useToast } from '../../components/useToast'
import { productById } from '../../data/catalog'
import { buildUserPrompt, MODEL, parseCopy, SYSTEM_PROMPT } from '../../engine/prompt'
import type { CaseType, CopyVariant, Lang, Product } from '../../engine/types'

/**
 * Live generation from the browser. The key is held in memory only and sent
 * straight to Anthropic's API; it's never stored or sent anywhere else.
 */
export function ClaudeDraft({ caseId, productId, anchor, onDraft, nextId }: { caseId: CaseType; productId: string; anchor?: Product; onDraft: (v: CopyVariant) => void; nextId: (l: Lang) => string }) {
  const [apiKey, setApiKey] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false })
  const toast = useToast()
  const product = productById.get(productId)!

  async function draft() {
    setState({ busy: true })
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 400,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: buildUserPrompt({ caseId, productId, facts: {} }, product, anchor, lang) }],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error?.message ?? `Request failed (${res.status})`)
      const out = parseCopy(data.content?.[0]?.text ?? '')
      onDraft({ id: nextId(lang), lang, ...out, status: 'pending', source: 'claude' })
      toast('A new draft is waiting for review')
      setState({ busy: false })
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <details className="draft">
      <summary>Draft a variant with Claude</summary>
      <p className="muted">
        Uses the same prompt as the build script: product claims and the situation, nothing about the shopper. New drafts arrive as “Needs review”. Paste an Anthropic API key to try it; it stays in
        this tab’s memory.
      </p>
      <div className="draft__row">
        <input type="password" placeholder="sk-ant-…" value={apiKey} onChange={(e) => setApiKey(e.target.value)} aria-label="Anthropic API key" autoComplete="off" />
        <Select
          label="Language"
          options={[
            { id: 'en', label: 'English' },
            { id: 'tr', label: 'Turkish' },
          ]}
          value={lang}
          onChange={setLang}
        />
        <Button disabled={!apiKey || state.busy} onClick={draft}>
          {state.busy ? 'Drafting…' : 'Draft variant'}
        </Button>
      </div>
      {state.busy && <Skeleton label="Claude is writing a draft" shape="text" />}
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <details>
        <summary>See the prompt</summary>
        <pre>{SYSTEM_PROMPT}</pre>
        <pre>{buildUserPrompt({ caseId, productId, facts: {} }, product, anchor, lang)}</pre>
      </details>
    </details>
  )
}
