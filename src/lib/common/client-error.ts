export class ClientError extends Error {
  title?: string
  showResetButton?: boolean = false

  constructor(props: {
    title?: string
    message?: string
    showResetButton?: boolean
    errorOptions?: ErrorOptions
  }) {
    super(props.message, props.errorOptions)

    this.title = props.title
    this.showResetButton = props.showResetButton
  }
}
