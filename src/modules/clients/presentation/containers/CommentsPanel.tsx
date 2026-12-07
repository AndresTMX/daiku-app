import { useCan } from '../../../../core/auth/useCan'
import { QueryState } from '../../../../shared/components/QueryState'
import { useCommentCategoriesQuery, useCommentsQuery } from '../../application/clientsAPI'
import { CommentsList } from '../components/CommentsList'
import { CommentForm } from './CommentForm'

export function CommentsPanel({ clientId }: { clientId: string }) {
  const comments = useCommentsQuery(clientId)
  const categories = useCommentCategoriesQuery()
  const canManage = useCan('clients', 'manage')

  const isLoading = comments.isLoading || categories.isLoading
  const error = comments.error ?? categories.error
  if (isLoading || error) {
    return (
      <QueryState
        error={error}
        isLoading={isLoading}
        what="los comentarios"
        onRetry={() => {
          void comments.refetch()
          void categories.refetch()
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {canManage && <CommentForm categories={categories.data ?? []} clientId={clientId} />}
      <CommentsList categories={categories.data ?? []} comments={comments.data ?? []} />
    </div>
  )
}
