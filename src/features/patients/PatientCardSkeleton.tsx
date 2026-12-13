import { Card, CardHeader, Identity } from './PatientCard.styles'
import { SkeletonAvatar, SkeletonLine } from './PatientCardSkeleton.styles'

export const PatientCardSkeleton = () => (
  <Card aria-hidden="true">
    <CardHeader>
      <SkeletonAvatar />
      <Identity>
        <SkeletonLine />
        <SkeletonLine $short />
      </Identity>
    </CardHeader>
    <SkeletonLine />
    <SkeletonLine />
    <SkeletonLine $short />
  </Card>
)
