import React, { useEffect, useRef } from 'react'
import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import {
  DataSheetGrid,
  DataSheetGridRef,
  DynamicDataSheetGrid,
  keyColumn,
  textColumn,
} from '../src'

jest.mock('react-resize-detector', () => ({
  useResizeDetector: () => ({ width: 100, height: 100 }),
}))

type Row = {
  id: number
  firstName: string | null
  lastName: string | null
}

const columns = [
  { ...keyColumn('firstName', textColumn), title: 'First name' },
  { ...keyColumn('lastName', textColumn), title: 'Last name' },
]

const rows: Row[] = [
  { id: 1, firstName: 'Ada', lastName: 'Lovelace' },
  { id: 2, firstName: 'Grace', lastName: 'Hopper' },
]

const expectGridRef = (ref: DataSheetGridRef | null) => {
  expect(ref).not.toBeNull()
  expect(ref).toEqual(
    expect.objectContaining({
      activeCell: null,
      selection: null,
      setActiveCell: expect.any(Function),
      setSelection: expect.any(Function),
    })
  )
}

test('DynamicDataSheetGrid renders and exposes its imperative ref', () => {
  let renderedRef: DataSheetGridRef | null = null

  const TestGrid = () => {
    const ref = useRef<DataSheetGridRef>(null)

    useEffect(() => {
      renderedRef = ref.current
    }, [])

    return <DynamicDataSheetGrid value={rows} columns={columns} ref={ref} />
  }

  render(<TestGrid />)

  expect(document.querySelector('.dsg-container')).toBeInTheDocument()
  expectGridRef(renderedRef)
})

test('DataSheetGrid renders and exposes its imperative ref', () => {
  let renderedRef: DataSheetGridRef | null = null

  const TestGrid = () => {
    const ref = useRef<DataSheetGridRef>(null)

    useEffect(() => {
      renderedRef = ref.current
    }, [])

    return <DataSheetGrid value={rows} columns={columns} ref={ref} />
  }

  render(<TestGrid />)

  expect(document.querySelector('.dsg-container')).toBeInTheDocument()
  expectGridRef(renderedRef)
})
