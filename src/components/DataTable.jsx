
export default function DataTable({rows=[], columns=[]}){
  return <div className="tableShell"><table>
    <thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={r.symbol||i}>{columns.map(c=><td key={c.key} className={c.className?.(r)||""}>{c.render?c.render(r):String(c.value?c.value(r):r[c.key]??"-")}</td>)}</tr>)}</tbody>
  </table></div>
}
