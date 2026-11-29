// =============================================================
// <DataTable /> – bordered card table driven by a column config
// -------------------------------------------------------------
//   <DataTable
//     label="Campaigns"
//     columns={[
//       { key: 'name', header: 'Campaign', render: (row) => …, width: '28%' },
//       { key: 'actions', header: <span className="visually-hidden">Actions</span>, align: 'end' },
//     ]}
//     rows={campaigns}
//     rowKey={(row) => row.id}
//     empty="No campaigns match your filters."
//   />
// column: key, header, render(row) (default: row[key]), width, align (start|end),
//         rowHeader (true → the cell is a <th scope="row">, use for the "name" column)
// rowClassName(row) → optional class for a row (e.g. 'is-highlighted' – a row
//         that was just added gets a soft background for a few seconds)
// Wide tables scroll horizontally inside the card (min-width via `minWidth`).
// =============================================================
import './DataTable.scss'

function DataTable({ label, columns, rows, rowKey, rowClassName, empty, minWidth = 860, className = '' }) {
  return (
    <div className={`omni-table ${className}`}>
      <div className="omni-table__scroll">
        <table aria-label={label} style={{ minWidth }}>
          <colgroup>
            {columns.map((column) => (
              <col key={column.key} style={column.width ? { width: column.width } : undefined} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={column.align === 'end' ? 'is-end' : undefined}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className={rowClassName?.(row) || undefined}>
                {columns.map((column) => {
                  const Cell = column.rowHeader ? 'th' : 'td'
                  return (
                    <Cell
                      key={column.key}
                      scope={column.rowHeader ? 'row' : undefined}
                      className={column.align === 'end' ? 'is-end' : undefined}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </Cell>
                  )
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="omni-table__empty">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
