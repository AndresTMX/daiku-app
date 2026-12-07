import { Chip } from '@heroui/react'
import { formatDateTime } from '../../../../shared/utils/formatDateTime'
import type { ClientComment, CommentCategory } from '../../domain/client'

interface CommentsListProps {
  comments: ClientComment[]
  categories: CommentCategory[]
}

export function CommentsList({ comments, categories }: CommentsListProps) {
  if (comments.length === 0) return <p className="text-muted">Aún no hay comentarios.</p>
  const nameOf = (code: string) => categories.find((category) => category.code === code)?.name ?? code
  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment) => (
        <li key={comment.id} className="flex flex-col gap-2 rounded-xl border border-separator p-4">
          <p className="flex items-center justify-between gap-2 text-sm text-muted">
            <Chip size="sm" variant="secondary">{nameOf(comment.category)}</Chip>
            <time dateTime={comment.createdAt}>{formatDateTime(comment.createdAt)}</time>
          </p>
          <p className="whitespace-pre-wrap">{comment.body}</p>
        </li>
      ))}
    </ul>
  )
}
