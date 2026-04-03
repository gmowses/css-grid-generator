import { useState } from 'react'
import { Copy, Sun, Moon, Languages, LayoutGrid } from 'lucide-react'

const translations = {
  en: {
    title: 'CSS Grid Generator',
    subtitle: 'Visual CSS Grid builder: set rows, columns and gap, click cells to span them, generate CSS output.',
    columns: 'Columns',
    rows: 'Rows',
    columnGap: 'Column Gap',
    rowGap: 'Row Gap',
    output: 'Generated CSS',
    copy: 'Copy',
    copied: 'Copied!',
    reset: 'Reset',
    preview: 'Grid Preview',
    clickToSpan: 'Click a cell to start a span selection, click another to complete it.',
    cssOutput: 'CSS Output',
    htmlOutput: 'HTML Output',
    builtBy: 'Built by',
  },
  pt: {
    title: 'Gerador de CSS Grid',
    subtitle: 'Construtor visual de CSS Grid: defina linhas, colunas e gap, clique em celulas para criar spans, gere o CSS.',
    columns: 'Colunas',
    rows: 'Linhas',
    columnGap: 'Gap de Coluna',
    rowGap: 'Gap de Linha',
    output: 'CSS Gerado',
    copy: 'Copiar',
    copied: 'Copiado!',
    reset: 'Resetar',
    preview: 'Preview do Grid',
    clickToSpan: 'Clique em uma celula para iniciar a selecao de span, clique em outra para completar.',
    cssOutput: 'Saida CSS',
    htmlOutput: 'Saida HTML',
    builtBy: 'Criado por',
  },
} as const

type Lang = keyof typeof translations

interface SpanArea { colStart: number; colEnd: number; rowStart: number; rowEnd: number; color: string }

const COLORS = ['#f87171', '#fb923c', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', '#94a3b8']

export default function CssGridGenerator() {
  const [lang, setLang] = useState<Lang>(() => navigator.language.startsWith('pt') ? 'pt' : 'en')
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [cols, setCols] = useState(4)
  const [rows, setRows] = useState(3)
  const [colGap, setColGap] = useState('16')
  const [rowGap, setRowGap] = useState('16')
  const [spans, setSpans] = useState<SpanArea[]>([])
  const [selectStart, setSelectStart] = useState<{ col: number; row: number } | null>(null)
  const [copied, setCopied] = useState<'css' | 'html' | null>(null)
  const [outputTab, setOutputTab] = useState<'css' | 'html'>('css')

  const t = translations[lang]

  const toggleDark = () => {
    setDark(d => {
      document.documentElement.classList.toggle('dark', !d)
      return !d
    })
  }

  const handleCellClick = (col: number, row: number) => {
    if (!selectStart) {
      setSelectStart({ col, row })
    } else {
      const colStart = Math.min(selectStart.col, col)
      const colEnd = Math.max(selectStart.col, col)
      const rowStart = Math.min(selectStart.row, row)
      const rowEnd = Math.max(selectStart.row, row)
      setSpans(s => [...s, { colStart, colEnd, rowStart, rowEnd, color: COLORS[s.length % COLORS.length] }])
      setSelectStart(null)
    }
  }

  const getSpanAt = (col: number, row: number): SpanArea | null => {
    return spans.find(s => col >= s.colStart && col <= s.colEnd && row >= s.rowStart && row <= s.rowEnd) ?? null
  }

  const isSpanOrigin = (col: number, row: number): boolean => {
    return spans.some(s => s.colStart === col && s.rowStart === row)
  }

  const generateCSS = (): string => {
    const lines = [
      '.grid-container {',
      `  display: grid;`,
      `  grid-template-columns: repeat(${cols}, 1fr);`,
      `  grid-template-rows: repeat(${rows}, 1fr);`,
      `  column-gap: ${colGap}px;`,
      `  row-gap: ${rowGap}px;`,
      '}',
    ]
    spans.forEach((s, i) => {
      lines.push('', `.grid-item-${i + 1} {`)
      if (s.colEnd > s.colStart) lines.push(`  grid-column: ${s.colStart} / ${s.colEnd + 2};`)
      if (s.rowEnd > s.rowStart) lines.push(`  grid-row: ${s.rowStart} / ${s.rowEnd + 2};`)
      lines.push('}')
    })
    return lines.join('\n')
  }

  const generateHTML = (): string => {
    const total = cols * rows
    const items = Array.from({ length: total }, (_, i) => {
      const spanIdx = spans.findIndex(s => {
        const col = (i % cols) + 1
        const row = Math.floor(i / cols) + 1
        return col >= s.colStart && col <= s.colEnd && row >= s.rowStart && row <= s.rowEnd
      })
      const cls = spanIdx >= 0 ? ` class="grid-item-${spanIdx + 1}"` : ''
      return `  <div${cls}>Item ${i + 1}</div>`
    })
    return `<div class="grid-container">\n${items.join('\n')}\n</div>`
  }

  const copyOutput = (type: 'css' | 'html') => {
    const text = type === 'css' ? generateCSS() : generateHTML()
    navigator.clipboard.writeText(text).then(() => {
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  const sliderClass = 'flex items-center gap-3'
  const inputClass = 'w-full h-1.5 cursor-pointer accent-pink-500'

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 transition-colors">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
              <LayoutGrid size={18} className="text-white" />
            </div>
            <span className="font-semibold">CSS Grid Generator</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(l => l === 'en' ? 'pt' : 'en')} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <Languages size={14} />
              {lang.toUpperCase()}
            </button>
            <button onClick={toggleDark} className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <a href="https://github.com/gmowses/css-grid-generator" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold">{t.title}</h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">{t.subtitle}</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Controls */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5">
              {[
                { label: t.columns, val: cols, set: setCols, min: 1, max: 8 },
                { label: t.rows, val: rows, set: setRows, min: 1, max: 6 },
              ].map(({ label, val, set, min, max }) => (
                <div key={label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="font-bold text-pink-500">{val}</span>
                  </div>
                  <div className={sliderClass}>
                    <button onClick={() => set(v => Math.max(min, v - 1))} className="w-6 h-6 rounded border border-zinc-200 dark:border-zinc-700 text-sm font-bold flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800">-</button>
                    <input type="range" min={min} max={max} value={val} onChange={e => set(Number(e.target.value))} className={inputClass} />
                    <button onClick={() => set(v => Math.min(max, v + 1))} className="w-6 h-6 rounded border border-zinc-200 dark:border-zinc-700 text-sm font-bold flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800">+</button>
                  </div>
                </div>
              ))}

              {[
                { label: t.columnGap, val: colGap, set: setColGap },
                { label: t.rowGap, val: rowGap, set: setRowGap },
              ].map(({ label, val, set }) => (
                <div key={label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="font-bold text-pink-500">{val}px</span>
                  </div>
                  <input type="range" min={0} max={48} value={val} onChange={e => set(e.target.value)} className={inputClass} />
                </div>
              ))}

              <button
                onClick={() => { setSpans([]); setSelectStart(null) }}
                className="w-full px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                {t.reset}
              </button>
            </div>

            {/* Preview */}
            <div className="lg:col-span-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
              <div>
                <h2 className="font-semibold">{t.preview}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">{t.clickToSpan}</p>
              </div>
              {selectStart && (
                <div className="text-xs text-pink-500 font-medium">Selecting from col {selectStart.col}, row {selectStart.row}...</div>
              )}
              <div
                className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/50 p-4"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${cols}, 1fr)`,
                  gridTemplateRows: `repeat(${rows}, 60px)`,
                  columnGap: `${colGap}px`,
                  rowGap: `${rowGap}px`,
                }}
              >
                {Array.from({ length: cols * rows }, (_, i) => {
                  const col = (i % cols) + 1
                  const row = Math.floor(i / cols) + 1
                  const span = getSpanAt(col, row)
                  const origin = isSpanOrigin(col, row)

                  if (span && !origin) return null

                  return (
                    <div
                      key={i}
                      onClick={() => handleCellClick(col, row)}
                      className={`rounded-md flex items-center justify-center text-xs font-mono font-bold cursor-pointer border-2 transition-all select-none ${selectStart?.col === col && selectStart?.row === row ? 'border-pink-500 ring-2 ring-pink-300' : ''}`}
                      style={{
                        gridColumn: span ? `${span.colStart} / ${span.colEnd + 2}` : undefined,
                        gridRow: span ? `${span.rowStart} / ${span.rowEnd + 2}` : undefined,
                        backgroundColor: span ? `${span.color}40` : undefined,
                        borderColor: span ? span.color : undefined,
                        color: span ? span.color : undefined,
                      }}
                    >
                      {span ? `${col},${row}` : <span className="text-zinc-400">{col},{row}</span>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Output */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 w-fit">
                {(['css', 'html'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setOutputTab(tab)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors uppercase ${outputTab === tab ? 'bg-white dark:bg-zinc-700 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                onClick={() => copyOutput(outputTab)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500 text-white text-xs font-medium hover:bg-pink-600 transition-colors"
              >
                <Copy size={12} />
                {copied === outputTab ? t.copied : t.copy}
              </button>
            </div>
            <pre className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 px-4 py-3 font-mono text-sm overflow-auto whitespace-pre select-all text-zinc-700 dark:text-zinc-300">
              {outputTab === 'css' ? generateCSS() : generateHTML()}
            </pre>
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-zinc-400">
          <span>{t.builtBy} <a href="https://github.com/gmowses" className="text-zinc-600 dark:text-zinc-300 hover:text-pink-500 transition-colors">Gabriel Mowses</a></span>
          <span>MIT License</span>
        </div>
      </footer>
    </div>
  )
}
