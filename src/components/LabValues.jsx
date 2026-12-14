/** Lab values for owners, with anything outside the normal range marked. */
export default function LabValues({ values }) {
  const flag = (v) => {
    const n = Number(v.value);
    if (v.value == null || Number.isNaN(n)) return null;
    if (v.high != null && n > Number(v.high)) return 'high';
    if (v.low != null && n < Number(v.low)) return 'low';
    return null;
  };
  return (
    <table className="lab-table">
      <tbody>
        {values.map((v, i) => {
          const f = flag(v);
          return (
            <tr key={i} className={f ? `lab-${f}` : ''}>
              <td>{v.name}</td>
              <td className="lab-num">{v.value ?? '—'} {v.unit ?? ''}</td>
              <td className="lab-range">{v.low != null || v.high != null ? `normal ${v.low ?? ''}–${v.high ?? ''}` : ''}</td>
              <td>{f && <span className={`lab-flag lab-flag-${f}`}>{f === 'high' ? '▲ Above normal' : '▼ Below normal'}</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
