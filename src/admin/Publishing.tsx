import { useMemo, useState } from 'react'
import { contentUnits, STATE_LABEL, type Unit } from './contentStatus'
import { Link } from './router'
import { ctx, publish, revertToPublished, saveDraft, useAdmin } from './store'
import { Badge, Btn, Card, Modal, confirmAction, cx, toast } from './ui'

/*
  Drafts and publishing, as people see them: the save state, the status of every page, project and content list
  (draft against live), the publish dialog (everything, or only chosen items) and the desktop/mobile preview.
*/

/** Every piece of content with its state, recomputed when the draft or the live version changes. */
export function useUnits() {
  const s = useAdmin()
  return useMemo(() => (s.ready ? contentUnits(s.doc, s.published, ctx(), s.doc.meta.touched) : []), [s.ready, s.doc, s.published, s.manifest])
}

export const isWaiting = (u: Unit) => u.pending

const KIND: Record<Unit['kind'], string> = { project: 'Project', page: 'Page', list: 'Content', text: 'Text' }

/** "Saving…", "Saved", "Unsaved changes", "Save failed": only "Saved" once the server has the changes. */
export function SaveState() {
  const s = useAdmin()
  if (s.save === 'saving') return <Badge tone="edited">Saving…</Badge>
  if (s.save === 'failed')
    return (
      <span className="flex items-center gap-2">
        <Badge tone="draft">Save failed</Badge>
        <button type="button" className="cursor-pointer text-[12px] font-medium underline" title={s.saveError} onClick={() => void saveDraft().catch((e) => toast((e as Error).message, 'error'))}>
          Try again
        </button>
      </span>
    )
  if (s.dirty) return <Badge tone="draft">● Unsaved changes</Badge>
  return <Badge tone="live">✓ Saved</Badge>
}

export function StatusBadges({ u }: { u: Unit }) {
  return (
    <span className="flex shrink-0 flex-wrap items-center gap-1.5">
      <Badge tone={u.state === 'published' ? 'live' : u.state === 'draft' ? 'draft' : 'hidden'}>{STATE_LABEL[u.state]}</Badge>
      {u.pending && u.state !== 'draft' && <Badge tone="edited">{u.removed ? 'Deleted in draft' : 'Changes pending'}</Badge>}
    </span>
  )
}

const ago = (iso?: string) => {
  if (!iso) return ''
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/* Publish ---------------------------------------------------------------------------------------------------------- */

/** Choose what goes live. Anything left unticked stays a draft, still saved, for later. */
export function PublishDialog({ onClose }: { onClose: () => void }) {
  const waiting = useUnits().filter(isWaiting)
  const [chosen, setChosen] = useState(() => new Set(waiting.map((u) => u.id)))
  const [busy, setBusy] = useState(false)
  const all = chosen.size === waiting.length
  const go = async () => {
    setBusy(true)
    try {
      await publish(all ? undefined : [...chosen])
      toast(all ? 'Published. Your changes are now live.' : `Published ${chosen.size} item${chosen.size === 1 ? '' : 's'}. The rest stay as drafts.`)
      onClose()
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title="Publish changes"
      onClose={onClose}
      wide
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="primary" disabled={busy || !chosen.size} onClick={go} autoFocus>
            {busy ? 'Publishing…' : all ? 'Publish everything' : `Publish ${chosen.size} selected`}
          </Btn>
        </>
      }
    >
      {!waiting.length ? (
        <p className="m-0 text-[14px] text-text-sub-1">Nothing is waiting: the website already shows everything in your draft.</p>
      ) : (
        <>
          <p className="m-0 text-[13.5px] leading-[1.55] text-text-sub-1">
            These differ from the live website. Ticked items go live now; anything you untick stays saved as a draft, so you can keep working on it and publish it later.
          </p>
          <label className="mt-4 flex items-center gap-2 text-[13px] font-medium">
            <input type="checkbox" checked={all} onChange={() => setChosen(all ? new Set() : new Set(waiting.map((u) => u.id)))} />
            All {waiting.length}
          </label>
          <ul className="m-0 mt-2 list-none space-y-1.5 p-0">
            {waiting.map((u) => (
              <li key={u.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-[10px] border edge-10 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={chosen.has(u.id)}
                    onChange={() =>
                      setChosen((c) => {
                        const n = new Set(c)
                        if (n.has(u.id)) n.delete(u.id)
                        else n.add(u.id)
                        return n
                      })
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">{u.label}</span>
                    <span className="block text-[11.5px] text-text-sub-2">
                      {KIND[u.kind]}
                      {u.state === 'draft' ? ' · new, not on the website yet' : u.removed ? ' · deleted in your draft' : ' · live, with changes'}
                      {u.touched ? ` · changed ${ago(u.touched)}` : ''}
                    </span>
                  </span>
                  <StatusBadges u={u} />
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  )
}

/* Preview ---------------------------------------------------------------------------------------------------------- */

/** The page as visitors will see it with your draft, at desktop or phone width. */
export function PreviewDialog({ path, onClose, onPublish }: { path: string; onClose: () => void; onPublish: () => void }) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [p, hash] = path.split('#')
  const src = `${p}?cms-preview=1${hash ? `#${hash}` : ''}`
  return (
    <Modal
      title={`Preview: ${p === '/' ? 'Homepage' : p}`}
      onClose={onClose}
      wide="xl"
      footer={
        <>
          <Btn onClick={() => window.open(src, '_blank')}>Open in a new tab</Btn>
          <Btn onClick={onClose}>Back to editing</Btn>
          <Btn tone="primary" onClick={onPublish}>
            Publish…
          </Btn>
        </>
      }
    >
      <div className="mb-3 flex items-center gap-3">
        <div role="tablist" aria-label="Preview size" className="flex gap-1 rounded-[14px] shade-5 p-1">
          {(['desktop', 'mobile'] as const).map((d) => (
            <button key={d} role="tab" type="button" aria-selected={device === d} onClick={() => setDevice(d)} className={cx('cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] capitalize', device === d ? 'bg-card font-medium shadow-sm' : 'text-text-sub-1')}>
              {d}
            </button>
          ))}
        </div>
        <span className="text-[12px] text-text-sub-2">Your saved draft, not the live website.</span>
      </div>
      <div className="grid place-items-center rounded-[12px] shade-5 p-2">
        <iframe
          key={device}
          src={src}
          title="Draft preview"
          className="h-[68vh] rounded-[8px] border-0 bg-white shadow"
          style={device === 'mobile' ? { width: 390 } : { width: '100%' }}
        />
      </div>
    </Modal>
  )
}

/* The dashboard's status list -------------------------------------------------------------------------------------- */

const FILTERS = [
  { id: 'waiting', label: 'Changes pending' },
  { id: 'draft', label: 'Drafts' },
  { id: 'unpublished', label: 'Unpublished' },
  { id: 'recent', label: 'Recently updated' },
  { id: 'all', label: 'Everything' },
] as const

export function ContentStatus({ onPublish }: { onPublish: () => void }) {
  const units = useUnits()
  const [f, setF] = useState<(typeof FILTERS)[number]['id']>('waiting')
  const count = {
    waiting: units.filter(isWaiting).length,
    draft: units.filter((u) => u.state === 'draft').length,
    unpublished: units.filter((u) => u.state === 'unpublished').length,
    recent: units.filter((u) => u.touched).length,
    all: units.length,
  }
  const shown =
    f === 'waiting'
      ? units.filter(isWaiting)
      : f === 'draft'
        ? units.filter((u) => u.state === 'draft')
        : f === 'unpublished'
          ? units.filter((u) => u.state === 'unpublished')
          : f === 'recent'
            ? units.filter((u) => u.touched).sort((a, b) => (b.touched ?? '').localeCompare(a.touched ?? '')).slice(0, 15)
            : units
  const revert = async (u: Unit) => {
    const ok = await confirmAction({
      title: u.state === 'draft' ? `Delete the draft “${u.label}”?` : `Revert “${u.label}” to the live version?`,
      body: u.state === 'draft' ? 'It has never been published, so this removes it from your draft. This can’t be undone.' : 'Your unpublished changes to it are thrown away and it goes back to what the website shows now. Other drafts are kept.',
      action: u.state === 'draft' ? 'Delete draft' : 'Revert to published',
      danger: true,
    })
    if (ok) {
      revertToPublished([u.id], `Reverted ${u.label} to the live version`)
      toast(`${u.label} matches the live website again.`)
    }
  }
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[15px] font-semibold">Content status</h2>
          <p className="m-0 mt-1 max-w-[60ch] text-[13px] text-text-sub-1">
            Every page, project and content list against the live website. Changes save on their own as drafts; nothing goes live until you publish it.
          </p>
        </div>
        <Btn tone="primary" disabled={!count.waiting} onClick={onPublish}>
          Review and publish{count.waiting ? ` (${count.waiting})` : ''}
        </Btn>
      </div>
      <div role="tablist" className="mt-4 flex flex-wrap gap-1">
        {FILTERS.map((x) => (
          <button key={x.id} role="tab" type="button" aria-selected={f === x.id} onClick={() => setF(x.id)} className={cx('cursor-pointer rounded-full border px-3 py-1 text-[12.5px]', f === x.id ? 'edge-30 bg-card font-medium' : 'edge-10 text-text-sub-1')}>
            {x.label} <span className="font-mono text-[11px] text-text-sub-2">{count[x.id]}</span>
          </button>
        ))}
      </div>
      <ul className="m-0 mt-3 list-none p-0">
        {shown.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t edge-7 py-2.5">
            <span className="min-w-0 flex-1">
              <Link to={u.to} className="block truncate text-[13.5px] font-medium hover:underline">
                {u.label}
              </Link>
              <span className="block text-[11.5px] text-text-sub-2">
                {KIND[u.kind]}
                {u.state === 'draft' ? ' · not yet published' : ''}
                {u.touched ? ` · updated ${ago(u.touched)}` : ''}
              </span>
            </span>
            <StatusBadges u={u} />
            {u.pending && (
              <Btn size="sm" tone="ghost" onClick={() => void revert(u)}>
                {u.state === 'draft' ? 'Delete draft' : 'Revert'}
              </Btn>
            )}
          </li>
        ))}
        {!shown.length && <li className="border-t edge-7 py-3 text-[13px] text-text-sub-2">{f === 'waiting' ? 'Nothing waiting: the website shows everything in your draft.' : 'Nothing here.'}</li>}
      </ul>
    </Card>
  )
}
