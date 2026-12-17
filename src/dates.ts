import { format, parseISO } from 'date-fns'

export const showDate = (value: string) => format(parseISO(value), 'EEE, d MMM yyyy')
export const showDateTime = (value: string) => format(parseISO(value), 'd MMM yyyy, h:mm a')
