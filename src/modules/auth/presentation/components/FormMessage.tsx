import { Alert } from '@heroui/react'

interface FormMessageProps {
  status: 'danger' | 'success'
  message: string
}

export function FormMessage({ status, message }: FormMessageProps) {
  return (
    <Alert status={status}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{message}</Alert.Description>
      </Alert.Content>
    </Alert>
  )
}
