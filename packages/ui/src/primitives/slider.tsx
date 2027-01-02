import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from '../lib/cn'
import { DRAWS_RING_HOOK } from '../lib/dom-hooks'

function Slider<Value extends number | readonly number[]>({
  className,
  children,
  defaultValue,
  value,
  min = 0,
  max = 100,
  said,
  ...props
}: SliderPrimitive.Root.Props<Value> & { said?: ((value: number) => string) | undefined }) {
  const values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [value ?? defaultValue ?? min]

  return (
    <SliderPrimitive.Root
      className={cn('data-horizontal:w-full data-vertical:h-full', className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      {children}
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-horizontal:min-h-7 pointer-coarse:data-horizontal:before:absolute pointer-coarse:data-horizontal:before:inset-x-0 pointer-coarse:data-horizontal:before:-top-1.5 pointer-coarse:data-horizontal:before:-bottom-2.5 pointer-coarse:data-horizontal:before:content-[''] data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-track select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5 after:absolute after:size-1.5 after:rounded-full after:bg-foreground data-horizontal:after:end-0 data-horizontal:after:top-0 data-vertical:after:start-0 data-vertical:after:top-0"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-foreground select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            {...DRAWS_RING_HOOK.on()}
            key={index}
            getAriaValueText={said && ((_, now) => said(now))}
            className="relative block shrink-0 rounded-inner border-2 border-foreground bg-paper text-foreground reacts outline-offset-2 outline-(--focus-ring) select-none has-focus-visible:outline-2 after:absolute after:-inset-x-3 after:-inset-y-2 data-[orientation=horizontal]:h-7 data-[orientation=horizontal]:w-4 data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-7"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

function SliderLabel({ className, ...props }: SliderPrimitive.Label.Props) {
  return <SliderPrimitive.Label data-slot="slider-label" className={cn(className)} {...props} />
}

export { Slider, SliderLabel }
