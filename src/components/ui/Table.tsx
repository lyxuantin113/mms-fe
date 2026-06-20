import React from 'react';

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  wrapperClassName?: string;
}

const TableRoot: React.FC<TableProps> = React.memo(({ children, className = '', wrapperClassName = '', ...props }) => {
  return (
    <div className={`w-full overflow-x-auto ${wrapperClassName}`}>
      <table className={`w-full text-left border-collapse ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
});
TableRoot.displayName = 'Table';

const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = React.memo(({ children, className = '', ...props }) => {
  return (
    <thead className={`bg-dark-950 border-b border-dark-800 text-xs font-bold uppercase tracking-wider text-dark-400 ${className}`} {...props}>
      {children}
    </thead>
  );
});
TableHeader.displayName = 'TableHeader';

const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = React.memo(({ children, className = '', ...props }) => {
  return (
    <tbody className={`divide-y divide-dark-800 text-sm ${className}`} {...props}>
      {children}
    </tbody>
  );
});
TableBody.displayName = 'TableBody';

const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = React.memo(({ children, className = '', ...props }) => {
  return (
    <tr className={`hover:bg-dark-800/40 text-dark-200 transition-colors ${className}`} {...props}>
      {children}
    </tr>
  );
});
TableRow.displayName = 'TableRow';

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  isHeader?: boolean;
}

const TableCell: React.FC<TableCellProps> = React.memo(({ children, isHeader = false, className = '', ...props }) => {
  const Component = isHeader ? 'th' : 'td';
  return (
    <Component className={`p-4 ${className}`} {...props}>
      {children}
    </Component>
  );
});
TableCell.displayName = 'TableCell';

export const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Cell: TableCell,
});

export default Table;
