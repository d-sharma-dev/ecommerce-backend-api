export function SkeletonBox({ width = '100%', height = 16, borderRadius = 6, style = {} }) {
  return (
    <div style={{
      width, height, borderRadius,
      background: 'linear-gradient(90deg, var(--card2) 25%, var(--border) 50%, var(--card2) 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite',
      ...style
    }}/>
  )
}

export function ProductCardSkeleton() {
  return (
    <div style={{
      background: 'var(--store-card)', border: '1px solid var(--store-border)',
      borderRadius: 12, overflow: 'hidden'
    }}>
      <SkeletonBox height={200} borderRadius={0}/>
      <div style={{padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8}}>
        <SkeletonBox width="40%" height={10}/>
        <SkeletonBox width="80%" height={14}/>
        <SkeletonBox width="50%" height={14}/>
      </div>
    </div>
  )
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{padding: '12px 14px'}}>
          <SkeletonBox height={12} width={i === 0 ? '60%' : '80%'}/>
        </td>
      ))}
    </tr>
  )
}