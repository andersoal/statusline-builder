import { useState } from 'react'
import { generateScript, generateSettings } from '../lib/generate'
import { SCENARIOS } from '../lib/sample'
import type { Config } from '../lib/types'
import { Button, CopyButton, Panel, cx } from './ui'

const SCRIPT_PATH = '~/.claude/statusline.sh'

type Tab = 'script' | 'settings' | 'install'

function Code({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <div className="overflow-auto max-h-[26rem] text-[12px] leading-[1.55] font-mono">
      <table className="w-full border-separate border-spacing-0">
        <tbody>
          {lines.map((line, i) => (
            <tr key={i}>
              <td className="select-none pr-3 pl-4 text-right align-top text-ink-700 w-10 sticky left-0 bg-ink-950">
                {i + 1}
              </td>
              <td className="pr-4 whitespace-pre text-ink-200">
                {line.startsWith('#') ? <span className="text-ink-600">{line}</span> : line || ' '}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function OutputPanel({ cfg }: { cfg: Config }) {
  const [tab, setTab] = useState<Tab>('script')
  const script = generateScript(cfg)
  const settings = generateSettings(cfg, SCRIPT_PATH)

  const installCommand = [
    `mkdir -p ~/.claude && cat > ${SCRIPT_PATH} <<'STATUSLINE_EOF'`,
    script.trimEnd(),
    'STATUSLINE_EOF',
    `chmod +x ${SCRIPT_PATH}`,
  ].join('\n')

  const testCommand = `echo '${JSON.stringify(SCENARIOS[0].data)}' | ${SCRIPT_PATH}`

  const body = tab === 'script' ? script : tab === 'settings' ? settings : installCommand

  const download = () => {
    const blob = new Blob([script], { type: 'text/x-shellscript' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'statusline.sh'
    a.click()
    URL.revokeObjectURL(url)
  }

  const tabs: [Tab, string][] = [
    ['script', 'statusline.sh'],
    ['settings', 'settings.json'],
    ['install', 'One-line install'],
  ]

  return (
    <Panel
      title="Output"
      subtitle="Copy the script, then point settings.json at it"
      right={
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={download}>
            Download
          </Button>
          <CopyButton text={body} variant="solid" label="Copy" />
        </div>
      }
    >
      <div className="flex gap-1 px-3 pt-3">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cx(
              'h-7 rounded-md px-2.5 text-xs font-medium font-mono transition-colors',
              tab === t
                ? 'bg-ink-800 text-ink-50'
                : 'text-ink-400 hover:text-ink-200 hover:bg-ink-850',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="m-3 rounded-lg border border-ink-800 bg-ink-950 py-2">
        <Code text={body} />
      </div>

      {tab === 'install' ? (
        <ol className="px-4 pb-4 text-xs text-ink-400 list-decimal ml-4 space-y-1">
          <li>Paste the block above into your shell — it writes the script and makes it executable.</li>
          <li>
            Merge the <span className="font-mono text-ink-200">settings.json</span> tab into{' '}
            <span className="font-mono text-ink-200">~/.claude/settings.json</span>.
          </li>
          <li>Restart Claude Code, or open a new session.</li>
        </ol>
      ) : (
        <div className="px-4 pb-4">
          <p className="text-xs text-ink-400 mb-1.5">Test it without launching Claude Code:</p>
          <div className="flex items-start gap-2">
            <code className="flex-1 min-w-0 rounded-lg border border-ink-800 bg-ink-950 px-2.5 py-2 text-[11px] font-mono text-ink-400 truncate">
              {testCommand}
            </code>
            <CopyButton text={testCommand} />
          </div>
        </div>
      )}
    </Panel>
  )
}
