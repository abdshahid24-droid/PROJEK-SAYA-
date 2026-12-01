import * as React from 'react'
import { cn } from '@/lib/utils'

type FieldGroupProps = React.ComponentProps<'div'>
type FieldProps = React.ComponentProps<'div'> & { orientation?: 'vertical' | 'horizontal' | 'responsive' }

function FieldGroup({ className, ...props }: FieldGroupProps) {
  return <div data-slot="field-group" className={cn('flex w-full flex-col gap-5', className)} {...props} />
}

function Field({ className, orientation = 'vertical', ...props }: FieldProps) {
  const orientationClass = orientation === 'horizontal' ? 'flex-row items-center' : 'flex-col'
  return <div role="group" data-slot="field" data-orientation={orientation} className={cn('flex w-full gap-2', orientationClass, className)} {...props} />
}

function FieldLabel({ className, ...props }: React.ComponentProps<'label'>) {
  return <label data-slot="field-label" className={cn('text-sm font-medium leading-none', className)} {...props} />
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="field-description" className={cn('text-xs leading-relaxed text-muted-foreground', className)} {...props} />
}

export { Field, FieldDescription, FieldGroup, FieldLabel }
