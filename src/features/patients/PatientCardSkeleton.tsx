import { Skeleton } from './PatientCardSkeleton.styles'

export const PatientCardSkeleton = () => (
  <Skeleton aria-hidden="true">
    <div className="card-header">
      <span className="avatar" />
      <div className="identity">
        <div className="line" />
        <div className="line line-short" />
      </div>
    </div>
    <div className="line" />
    <div className="line" />
    <div className="line line-short" />
  </Skeleton>
)
