import type { SegmentKind } from './types'

export type Lang = 'en' | 'ko'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'ko', label: '한국어' },
]

/**
 * UI copy. English is the source of truth for the key set; a missing Korean
 * entry falls back to English rather than showing the key.
 */
const EN = {
  'app.title': 'Status Line Builder',
  'app.tagline': 'Design a statusline.sh for Claude Code',
  'app.presets': 'Presets',
  'app.shareLink': 'Share link',
  'app.copied': 'Copied',
  'app.docs': 'Docs',
  'app.footer.privacy': 'Everything runs in your browser — nothing is uploaded. Built against the',
  'app.footer.spec': 'Claude Code status line spec',
  'app.language': 'Language',

  'preset.minimal.name': 'Minimal',
  'preset.minimal.desc': 'Model and folder. Nothing else.',
  'preset.developer.name': 'Developer',
  'preset.developer.desc': 'Model, folder, branch, git status, context.',
  'preset.powerline.name': 'Powerline',
  'preset.powerline.desc': 'Solid colour blocks with arrow transitions. Needs a Nerd Font.',
  'preset.budget.name': 'Budget watch',
  'preset.budget.desc': 'Cost, session time, and both rate-limit windows with their resets.',
  'preset.context.name': 'Context focus',
  'preset.context.desc': 'A usage bar, percentage, and token counts.',
  'preset.everything.name': 'Kitchen sink',
  'preset.everything.desc': 'Almost every field, so you can strip back what you do not need.',

  'scenario.typical.label': 'Mid-session',
  'scenario.typical.hint': 'Everything populated — the payload you see most of the time.',
  'scenario.fresh.label': 'Fresh session',
  'scenario.fresh.hint': 'Before the first API call: no cost, no context, no PR, no rate limits.',
  'scenario.worktree.label': 'Worktree + agent',
  'scenario.worktree.hint': 'A --worktree session running a named agent, near the context limit.',
  'scenario.plain.label': 'No git, long path',
  'scenario.plain.hint': 'Outside a repo, deep directory — checks how paths degrade.',

  'preview.empty': 'nothing to show for this payload',
  'preview.nerdFont': 'Powerline arrows need a Nerd Font in your terminal.',
  'preview.pin': 'Pin',
  'preview.unpin': 'Unpin',
  'preview.pinHint': 'Keep the preview visible while you scroll the page.',

  'palette.title': 'Segments',
  'palette.subtitle': 'Click to append to the status line',
  'palette.search': 'Search segments…',
  'palette.optional': 'optional',
  'palette.optionalTitle': 'Not always present in the payload',
  'palette.noMatch': 'No segment matches “{query}”.',

  'group.model': 'Model & Session',
  'group.dir': 'Directory & Git',
  'group.context': 'Context & Limits',
  'group.cost': 'Cost & Activity',
  'group.layout': 'Layout',
  'group.custom': 'Custom',

  'order.title': 'Order',
  'order.clear': 'Clear',
  'order.dragToReorder': 'drag to reorder',
  'order.segments': '{count} segments',
  'order.segment': '1 segment',
  'order.lines': '{count} lines',
  'order.empty': 'Pick a segment on the left to start.',
  'order.hidden': 'empty in this payload — hidden',
  'order.newLine': '↵ new line — line {n} starts below',
  'order.moveUp': 'Move up',
  'order.moveDown': 'Move down',
  'order.duplicate': 'Duplicate',
  'order.remove': 'Remove',
  'order.lineTitle': 'Line {n}',

  'inspect.title': 'Segment',
  'inspect.subtitle': 'Select a segment to style it',
  'inspect.placeholder':
    'Click a segment in the order list — or in the preview — to change its icon, colours and formatting.',
  'inspect.icon': 'Icon or prefix',
  'inspect.iconHint':
    'Rendered before the value, separated by a space. Any text works, not just these.',
  'inspect.noIcon': 'No icon',
  'inspect.suffix': 'Suffix',
  'inspect.suffixHint':
    'Appended straight after the value, with no space — units, a trailing glyph.',
  'inspect.suffixPlaceholder': 'e.g. % or  ago',
  'inspect.colour': 'Colour',
  'inspect.textColour': 'Text colour',
  'inspect.blockColour': 'Block colour',
  'inspect.hideWhenEmpty': 'Hide when empty',
  'inspect.hideWhenEmptyHint': 'Drops the segment and its separator when the value is blank.',
  'inspect.lineBreakBody':
    'Segments after this point render on the next row, with their own separators and powerline chain. Drag it in the order list to move where the line splits.',

  'inspect.pathStyle': 'Path style',
  'inspect.pathStyle.basename': 'Folder name — web-app',
  'inspect.pathStyle.short': 'Shortened — ~/w/a/web-app',
  'inspect.pathStyle.tilde': 'Home-relative — ~/work/acme/web-app',
  'inspect.pathStyle.full': 'Full path',
  'inspect.decimals': 'Decimal places',
  'inspect.barWidth': 'Bar width — {n} characters',
  'inspect.barStyle': 'Bar style',
  'inspect.barStyleHint': 'All five render without a Nerd Font. ASCII avoids Unicode entirely.',
  'inspect.dateFormat': 'date format',
  'inspect.dateFormatHint':
    'Passed to date(1). Set a refresh interval below so it keeps ticking.',
  'inspect.command': 'Shell command',
  'inspect.commandHint':
    'Runs on every status line update — keep it under a few milliseconds.',
  'inspect.text': 'Text',

  'inspect.show': 'Show',
  'inspect.usageBar': 'Usage bar',
  'inspect.percentage': 'Percentage',
  'inspect.tokenCounts': 'Token counts',
  'inspect.tokenCountsHint': 'Tokens in context against the window size.',
  'inspect.rendersAs': 'Renders as {value}',
  'inspect.pickOne': 'Pick at least one part.',
  'inspect.rateBarHint':
    'Drawn ahead of the text. Tracks the used percentage even when only the reset is shown.',
  'inspect.rate.both': 'Both — {value}',
  'inspect.rate.percent': 'Used only — {value}',
  'inspect.rate.reset': 'Reset only — {value}',
  'inspect.resetDisplay': 'Reset display',
  'inspect.resetDisplayHint': 'A countdown needs a refresh interval below to stay accurate.',
  'inspect.reset.countdown': 'Time remaining — 2h 14m',
  'inspect.reset.clock': 'Clock time — 18:30',

  'style.title': 'Style & output',
  'style.subtitle': 'Applies to the whole status line',
  'style.separator': 'Separator',
  'style.sep.powerline': 'Powerline',
  'style.sep.plain': 'Pipe',
  'style.sep.space': 'Spaces',
  'style.sep.custom': 'Custom',
  'style.customSeparator': 'Custom separator',
  'style.separatorColour': 'Separator colour',
  'style.bold': 'Bold text',
  'style.padding': 'Left padding — {n} characters',
  'style.paddingHint': 'Written to settings.json.',
  'style.refresh': 'Refresh interval',
  'style.refreshHint':
    'Re-runs the script on a timer. Needed for clocks and background git changes.',
  'style.refresh.off': 'Event-driven only',
  'style.refresh.1': 'Every second',
  'style.refresh.5': 'Every 5 seconds',
  'style.refresh.30': 'Every 30 seconds',
  'style.parser': 'JSON parser',
  'style.parserHint': 'Auto uses jq when installed and falls back to python3.',
  'style.parser.auto': 'Auto — jq, then python3',
  'style.parser.jq': 'jq only',
  'style.parser.python3': 'python3 only',
  'style.cacheGit': 'Cache git lookups',
  'style.cacheGitHint':
    'Reuses branch and status for 3 seconds, keyed by session id. Recommended for large repos.',
  'style.previewBg': 'Preview background',

  'output.title': 'Output',
  'output.subtitle': 'Copy the script, then point settings.json at it',
  'output.download': 'Download',
  'output.copy': 'Copy',
  'output.tab.install': 'One-line install',
  'output.install.1':
    'Paste the block above into your shell — it writes the script and makes it executable.',
  'output.install.2a': 'Merge the',
  'output.install.2b': 'tab into',
  'output.install.3': 'Restart Claude Code, or open a new session.',
  'output.test': 'Test it without launching Claude Code:',
} as const

export type StringKey = keyof typeof EN

const KO: Partial<Record<StringKey, string>> = {
  'app.title': '스테이터스 라인 빌더',
  'app.tagline': 'Claude Code용 statusline.sh 만들기',
  'app.presets': '프리셋',
  'app.shareLink': '링크 공유',
  'app.copied': '복사됨',
  'app.docs': '문서',
  'app.footer.privacy': '모든 처리는 브라우저에서 일어나며, 아무것도 업로드되지 않습니다. 기준은',
  'app.footer.spec': 'Claude Code 스테이터스 라인 스펙',
  'app.language': '언어',

  'preset.minimal.name': '최소',
  'preset.minimal.desc': '모델과 폴더만.',
  'preset.developer.name': '개발자',
  'preset.developer.desc': '모델, 폴더, 브랜치, git 상태, 컨텍스트.',
  'preset.powerline.name': '파워라인',
  'preset.powerline.desc': '화살표로 이어지는 색 블록. Nerd Font가 필요합니다.',
  'preset.budget.name': '사용량 감시',
  'preset.budget.desc': '비용, 세션 시간, 두 사용량 창과 각 초기화 시각.',
  'preset.context.name': '컨텍스트 중심',
  'preset.context.desc': '사용량 바, 퍼센트, 토큰 수.',
  'preset.everything.name': '전부 넣기',
  'preset.everything.desc': '거의 모든 필드. 필요 없는 것을 덜어내며 쓰세요.',

  'scenario.typical.label': '세션 중',
  'scenario.typical.hint': '모든 값이 채워진 상태 — 평소에 보게 되는 페이로드입니다.',
  'scenario.fresh.label': '새 세션',
  'scenario.fresh.hint':
    '첫 API 호출 전: 비용도, 컨텍스트도, PR도, 사용량 정보도 없습니다.',
  'scenario.worktree.label': '워크트리 + 에이전트',
  'scenario.worktree.hint':
    '이름 붙은 에이전트로 도는 --worktree 세션. 컨텍스트 한도에 가깝습니다.',
  'scenario.plain.label': 'git 없음, 긴 경로',
  'scenario.plain.hint': 'repo 밖의 깊은 디렉터리 — 경로가 어떻게 줄어드는지 확인합니다.',

  'preview.empty': '이 페이로드에서는 표시할 것이 없습니다',
  'preview.nerdFont': '파워라인 화살표는 터미널에 Nerd Font가 설치돼 있어야 보입니다.',
  'preview.pin': '고정',
  'preview.unpin': '고정 해제',
  'preview.pinHint': '페이지를 내려도 미리보기가 계속 보이게 합니다.',

  'palette.title': '세그먼트',
  'palette.subtitle': '클릭하면 스테이터스 라인 끝에 추가됩니다',
  'palette.search': '세그먼트 검색…',
  'palette.optional': '선택적',
  'palette.optionalTitle': '페이로드에 항상 있는 값은 아닙니다',
  'palette.noMatch': '“{query}”와 일치하는 세그먼트가 없습니다.',

  'group.model': '모델 & 세션',
  'group.dir': '디렉터리 & Git',
  'group.context': '컨텍스트 & 사용량',
  'group.cost': '비용 & 활동',
  'group.layout': '레이아웃',
  'group.custom': '사용자 지정',

  'order.title': '순서',
  'order.clear': '전체 삭제',
  'order.dragToReorder': '끌어서 순서 변경',
  'order.segments': '세그먼트 {count}개',
  'order.segment': '세그먼트 1개',
  'order.lines': '{count}줄',
  'order.empty': '왼쪽에서 세그먼트를 골라 시작하세요.',
  'order.hidden': '이 페이로드에서는 값이 없어 숨겨집니다',
  'order.newLine': '↵ 줄바꿈 — 아래부터 {n}번째 줄',
  'order.moveUp': '위로',
  'order.moveDown': '아래로',
  'order.duplicate': '복제',
  'order.remove': '삭제',
  'order.lineTitle': '{n}번째 줄',

  'inspect.title': '세그먼트',
  'inspect.subtitle': '세그먼트를 선택하면 꾸밀 수 있습니다',
  'inspect.placeholder':
    '순서 목록이나 미리보기에서 세그먼트를 클릭하면 아이콘, 색, 표기 방식을 바꿀 수 있습니다.',
  'inspect.icon': '아이콘 또는 앞 문자',
  'inspect.iconHint': '값 앞에 공백 하나를 두고 붙습니다. 아래 목록 외에 아무 문자나 쓸 수 있습니다.',
  'inspect.noIcon': '아이콘 없음',
  'inspect.suffix': '뒤에 붙일 문자',
  'inspect.suffixHint': '값 바로 뒤에 공백 없이 붙습니다 — 단위나 꼬리 기호에 씁니다.',
  'inspect.suffixPlaceholder': '예: % 또는  남음',
  'inspect.colour': '색',
  'inspect.textColour': '글자 색',
  'inspect.blockColour': '블록 색',
  'inspect.hideWhenEmpty': '값이 없으면 숨기기',
  'inspect.hideWhenEmptyHint': '값이 비면 세그먼트와 구분자를 함께 없앱니다.',
  'inspect.lineBreakBody':
    '이 지점 뒤의 세그먼트는 다음 줄에 그려지며, 구분자와 파워라인 연결도 줄마다 따로 시작합니다. 순서 목록에서 끌어 옮기면 줄이 나뉘는 위치가 바뀝니다.',

  'inspect.pathStyle': '경로 표기',
  'inspect.pathStyle.basename': '폴더 이름 — web-app',
  'inspect.pathStyle.short': '축약 — ~/w/a/web-app',
  'inspect.pathStyle.tilde': '홈 기준 — ~/work/acme/web-app',
  'inspect.pathStyle.full': '전체 경로',
  'inspect.decimals': '소수점 자리',
  'inspect.barWidth': '바 길이 — {n}칸',
  'inspect.barStyle': '바 모양',
  'inspect.barStyleHint':
    '다섯 가지 모두 Nerd Font 없이 표시됩니다. ASCII는 유니코드를 아예 쓰지 않습니다.',
  'inspect.dateFormat': 'date 형식',
  'inspect.dateFormatHint': 'date(1)에 그대로 전달됩니다. 아래 갱신 주기를 설정해야 계속 흘러갑니다.',
  'inspect.command': '셸 명령',
  'inspect.commandHint':
    '스테이터스 라인이 갱신될 때마다 실행됩니다 — 수 밀리초 안에 끝나야 합니다.',
  'inspect.text': '텍스트',

  'inspect.show': '표시 항목',
  'inspect.usageBar': '사용량 바',
  'inspect.percentage': '퍼센트',
  'inspect.tokenCounts': '토큰 수',
  'inspect.tokenCountsHint': '컨텍스트에 들어간 토큰 수를 창 크기와 함께 보여줍니다.',
  'inspect.rendersAs': '결과: {value}',
  'inspect.pickOne': '하나 이상 골라주세요.',
  'inspect.rateBarHint':
    '글자 앞에 그려집니다. 초기화 시각만 표시할 때도 사용률을 따라갑니다.',
  'inspect.rate.both': '둘 다 — {value}',
  'inspect.rate.percent': '사용률만 — {value}',
  'inspect.rate.reset': '초기화만 — {value}',
  'inspect.resetDisplay': '초기화 표기',
  'inspect.resetDisplayHint': '남은 시간으로 두려면 아래 갱신 주기를 설정해야 정확합니다.',
  'inspect.reset.countdown': '남은 시간 — 2h 14m',
  'inspect.reset.clock': '시각 — 18:30',

  'style.title': '스타일 & 출력',
  'style.subtitle': '스테이터스 라인 전체에 적용됩니다',
  'style.separator': '구분자',
  'style.sep.powerline': '파워라인',
  'style.sep.plain': '막대',
  'style.sep.space': '공백',
  'style.sep.custom': '직접 입력',
  'style.customSeparator': '구분자 직접 입력',
  'style.separatorColour': '구분자 색',
  'style.bold': '굵게',
  'style.padding': '왼쪽 여백 — {n}칸',
  'style.paddingHint': 'settings.json에 기록됩니다.',
  'style.refresh': '갱신 주기',
  'style.refreshHint':
    '스크립트를 주기적으로 다시 실행합니다. 시계나 백그라운드 git 변화에 필요합니다.',
  'style.refresh.off': '이벤트가 있을 때만',
  'style.refresh.1': '1초마다',
  'style.refresh.5': '5초마다',
  'style.refresh.30': '30초마다',
  'style.parser': 'JSON 파서',
  'style.parserHint': '자동은 jq가 있으면 쓰고, 없으면 python3로 넘어갑니다.',
  'style.parser.auto': '자동 — jq, 없으면 python3',
  'style.parser.jq': 'jq만',
  'style.parser.python3': 'python3만',
  'style.cacheGit': 'git 조회 캐시',
  'style.cacheGitHint':
    '세션 id 기준으로 브랜치와 상태를 3초간 재사용합니다. 큰 repo에 권장합니다.',
  'style.previewBg': '미리보기 배경',

  'output.title': '출력',
  'output.subtitle': '스크립트를 복사한 뒤 settings.json이 이 파일을 가리키게 하세요',
  'output.download': '다운로드',
  'output.copy': '복사',
  'output.tab.install': '한 줄 설치',
  'output.install.1': '위 블록을 셸에 붙여넣으세요 — 스크립트를 만들고 실행 권한까지 줍니다.',
  'output.install.2a': '',
  'output.install.2b': '탭의 내용을 다음 파일에 합치세요:',
  'output.install.3': 'Claude Code를 다시 시작하거나 새 세션을 여세요.',
  'output.test': 'Claude Code를 띄우지 않고 시험해보기:',
}

/** Segment labels and descriptions, keyed the same way the catalogue is. */
const SEGMENTS_KO: Partial<Record<SegmentKind, { label: string; desc: string }>> = {
  model: { label: '모델', desc: '사용 중인 모델의 표시 이름, 예: "Opus".' },
  model_id: { label: '모델 ID', desc: '모델 식별자 전체, 예: "claude-opus-5".' },
  session_name: {
    label: '세션 이름',
    desc: '직접 정하거나 AI가 붙인 세션 제목. 이름이 없으면 나오지 않습니다.',
  },
  session_id: { label: '세션 ID', desc: '세션 식별자의 앞 8자.' },
  version: { label: 'CC 버전', desc: 'Claude Code 버전 문자열.' },
  output_style: { label: '출력 스타일', desc: '현재 출력 스타일 이름.' },
  agent: { label: '에이전트', desc: '세션에 지정된 에이전트 이름. --agent 없이는 나오지 않습니다.' },
  effort: {
    label: '추론 강도',
    desc: '추론 강도 단계. 이 설정을 지원하지 않는 모델에서는 나오지 않습니다.',
  },
  thinking: { label: '확장 사고', desc: '확장 사고가 켜져 있을 때만 표시됩니다.' },
  fast_mode: { label: '빠른 모드', desc: '빠른 모드가 켜져 있을 때만 표시됩니다.' },
  vim_mode: {
    label: 'Vim 모드',
    desc: 'NORMAL / INSERT / VISUAL. 중복을 피하려면 hideVimModeIndicator를 설정하세요.',
  },
  cwd: { label: '현재 디렉터리', desc: 'workspace.current_dir — Claude가 작업 중인 디렉터리.' },
  project_dir: {
    label: '프로젝트 디렉터리',
    desc: 'workspace.project_dir — Claude Code를 실행한 위치. 워크트리 세션에서는 원본 프로젝트를 표시합니다.',
  },
  repo: { label: '리포지토리', desc: 'origin 리모트에서 읽은 owner/name.' },
  git_branch: { label: 'Git 브랜치', desc: '`git branch --show-current`로 읽은 현재 브랜치.' },
  git_status: { label: 'Git 상태', desc: 'staged(+)와 수정된(~) 파일 수.' },
  worktree: { label: '워크트리', desc: '연결된 워크트리 이름. 메인 워크트리에서는 나오지 않습니다.' },
  pr: { label: '풀 리퀘스트', desc: '브랜치에 열려 있는 PR 번호와 리뷰 상태.' },
  context: {
    label: '컨텍스트 창',
    desc: '컨텍스트 창 사용량: 바, 퍼센트, 토큰 수.',
  },
  rate_limit_5h: {
    label: '5시간 사용량',
    desc: '5시간 사용 창: 사용률, 초기화 시각, 또는 둘 다. Pro/Max 플랜에서만 나옵니다.',
  },
  rate_limit_7d: {
    label: '7일 사용량',
    desc: '7일 사용 창: 사용률, 초기화 시각, 또는 둘 다. Pro/Max 플랜에서만 나옵니다.',
  },
  cost: { label: '세션 비용', desc: '세션 비용 추정치(USD). /clear하면 초기화됩니다.' },
  lines_changed: { label: '변경된 줄 수', desc: '세션 중 추가·삭제된 줄 수.' },
  duration: { label: '세션 시간', desc: '세션이 시작된 뒤 흐른 실제 시간.' },
  api_duration: { label: 'API 시간', desc: 'API 응답을 기다린 시간.' },
  line_break: {
    label: '줄바꿈',
    desc: '새 줄을 시작합니다. Claude Code는 출력의 각 줄을 별도 행으로, 구분자도 따로 그립니다.',
  },
  clock: { label: '시계', desc: '현재 시각. 계속 흘러가게 하려면 갱신 주기와 함께 쓰세요.' },
  user_host: { label: '사용자 @ 호스트', desc: '셸 사용자와 짧은 호스트 이름.' },
  text: { label: '고정 텍스트', desc: '아무 문자나 이모지.' },
  command: { label: '셸 명령', desc: '명령의 출력. 갱신마다 실행되니 빨라야 합니다.' },
}

const DICTS: Record<Lang, Partial<Record<StringKey, string>>> = { en: EN, ko: KO }

export type Translate = (key: StringKey, vars?: Record<string, string | number>) => string

export const makeTranslate =
  (lang: Lang): Translate =>
  (key, vars) => {
    const raw = DICTS[lang][key] ?? EN[key]
    if (!vars) return raw
    return raw.replace(/\{(\w+)\}/g, (m, name) => String(vars[name] ?? m))
  }

/** Segment label/description for a language, falling back to the catalogue. */
export const segmentCopy = (
  lang: Lang,
  kind: SegmentKind,
  fallback: { label: string; desc: string },
) => (lang === 'ko' ? (SEGMENTS_KO[kind] ?? fallback) : fallback)

const STORAGE_KEY = 'statusline-builder:lang'

export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ko'

/** Stored choice first, then the browser's preference, then English. */
export const detectLang = (): Lang => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLang(stored)) return stored
  } catch {
    /* private mode — fall through to the browser preference */
  }
  const preferences = navigator.languages?.length
    ? navigator.languages
    : [navigator.language ?? '']
  for (const tag of preferences) {
    const primary = tag.toLowerCase().split('-')[0]
    if (primary === 'ko') return 'ko'
    if (primary === 'en') return 'en'
  }
  return 'en'
}

export const storeLang = (lang: Lang) => {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* storage unavailable — the choice lasts for this page only */
  }
}
