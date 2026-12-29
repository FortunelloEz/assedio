/** Casa Rovere: una quercia d'oro su verde. */
export default function Stemma({ misura = 84 }) {
  return (
    <svg viewBox="0 0 100 116" width={misura} height={misura * 1.16} aria-hidden="true">
      <path d="M50 3l43 11v38c0 31-21 49-43 61C28 101 7 83 7 52V14z" fill="#d9a441" /><path d="M50 9l37 9.500V52c0 27-18 43-37 54C31 95 13 79 13 52V18.500z" fill="#1f5c3d" />
      <path d="M50 9v97C31 95 13 79 13 52V18.500z" fill="#2a7350" />
      <g fill="#f0c65a"><path d="M46.500 88c1.500-9 1.200-17-1-25l-11-8 2-2.500 9 5V44h9v14l9-5 2 2.500-11 8c-2.200 8-2.500 16-1 25l6 5h-20z" /><circle cx="50" cy="32" r="11" /><circle cx="36" cy="38" r="9.500" /><circle cx="64" cy="38" r="9.500" /><circle cx="29" cy="49" r="7.500" /><circle cx="71" cy="49" r="7.500" /><circle cx="42" cy="47" r="8" /><circle cx="58" cy="47" r="8" /></g>
      <g fill="#b8862f"><circle cx="38" cy="41" r="2.200" /><circle cx="51" cy="33" r="2.200" /><circle cx="63" cy="42" r="2.200" /><circle cx="50" cy="48" r="2.200" /></g>
    </svg>
  )
}
