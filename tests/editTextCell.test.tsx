import React from 'react'
import '@testing-library/jest-dom'
import userEvent from '@testing-library/user-event'
import { act, render, waitFor } from '@testing-library/react'
import {
  Column,
  createTextColumn,
  DataSheetGridRef,
  keyColumn,
  textColumn,
} from '../src'
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { DataWrapper } from './helpers/DataWrapper'

jest.mock('react-resize-detector', () => ({
  useResizeDetector: () => ({ width: 100, height: 100 }),
}))

const columns: Column[] = [
  keyColumn('firstName', textColumn),
  keyColumn('lastName', textColumn),
]

const lazyColumns: Column[] = [
  keyColumn('firstName', createTextColumn({ continuousUpdates: false })),
  keyColumn('lastName', createTextColumn({ continuousUpdates: false })),
]

const waitForEditingInput = async () => {
  await waitFor(() => expect(document.activeElement).toHaveClass('dsg-input'))
  return document.activeElement as HTMLInputElement
}

const keyboard = async (keys: string) => {
  await act(async () => {
    userEvent.keyboard(keys)
  })
}

const tab = async () => {
  await act(async () => {
    userEvent.tab()
  })
}

test('Type to replace', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={columns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 0 }))

  await keyboard('K')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'K', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
  await keyboard('imbal')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Kimbal', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )

  await keyboard('[Enter]')
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 0,
      colId: 'firstName',
      row: 1,
    })
  )
})

test('Type to replace from selection', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={columns} />)

  await act(async () =>
    ref.current.setSelection({
      min: { col: 0, row: 0 },
      max: { col: 1, row: 1 },
    })
  )

  await keyboard('K')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'K', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
  await keyboard('imbal')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Kimbal', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
  await waitFor(() =>
    expect(ref.current.selection).toEqual({
      min: { col: 0, colId: 'firstName', row: 0 },
      max: { col: 0, colId: 'firstName', row: 0 },
    })
  )

  await keyboard('[Enter]')
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 0,
      colId: 'firstName',
      row: 1,
    })
  )
})

test('Enter to edit', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={columns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 1 }))

  await keyboard('[Enter]')
  await waitForEditingInput()
  await keyboard('[ArrowRight]rey')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeffrey', lastName: 'Bezos' },
    ])
  )
  await keyboard('[Enter]')
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 0,
      colId: 'firstName',
      row: 1,
    })
  )
})

test('Non-ascii character to edit', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={columns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 1 }))

  await keyboard('ş')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'ş', lastName: 'Bezos' },
    ])
  )
})

test('Lazy cell validate with Enter', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={lazyColumns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 0 }))

  await keyboard('K')
  const input = await waitForEditingInput()
  expect(input.value).toBe('K')
  await keyboard('imbal')
  await waitFor(() => expect(input.value).toBe('Kimbal'))
  expect(data.current).toEqual([
    { firstName: 'Elon', lastName: 'Musk' },
    { firstName: 'Jeff', lastName: 'Bezos' },
  ])
  await keyboard('[Enter]')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Kimbal', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 0,
      colId: 'firstName',
      row: 1,
    })
  )
})

test('Lazy cell validate with Arrow', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={lazyColumns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 1 }))

  await keyboard('[Enter]')
  const input = await waitForEditingInput()
  await keyboard('[ArrowRight]rey')
  await waitFor(() => expect(input.value).toBe('Jeffrey'))
  expect(data.current).toEqual([
    { firstName: 'Elon', lastName: 'Musk' },
    { firstName: 'Jeff', lastName: 'Bezos' },
  ])
  await keyboard('[ArrowUp]')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeffrey', lastName: 'Bezos' },
    ])
  )
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 0,
      colId: 'firstName',
      row: 0,
    })
  )
})

test('Lazy cell validate with Tab', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={lazyColumns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 0 }))

  await keyboard('K')
  const input = await waitForEditingInput()
  expect(input.value).toBe('K')
  await keyboard('imbal')
  await waitFor(() => expect(input.value).toBe('Kimbal'))
  expect(data.current).toEqual([
    { firstName: 'Elon', lastName: 'Musk' },
    { firstName: 'Jeff', lastName: 'Bezos' },
  ])
  await tab()
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Kimbal', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
  await waitFor(() =>
    expect(ref.current.activeCell).toEqual({
      col: 1,
      colId: 'lastName',
      row: 0,
    })
  )
})

test('Lazy cell cancel with Escape', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(<DataWrapper dataRef={data} dsgRef={ref} columns={lazyColumns} />)

  await act(async () => ref.current.setActiveCell({ col: 0, row: 0 }))

  await keyboard('K')
  const input = await waitForEditingInput()
  expect(input.value).toBe('K')
  await keyboard('imbal[Escape]')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ])
  )
})

test('Edit cell auto add row', async () => {
  const ref = { current: null as unknown as DataSheetGridRef }
  const data = {
    current: [
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeff', lastName: 'Bezos' },
    ],
  }

  render(
    <DataWrapper dataRef={data} dsgRef={ref} columns={columns} autoAddRow />
  )

  await act(async () => ref.current.setActiveCell({ col: 0, row: 1 }))

  await keyboard('[Enter]')
  await waitForEditingInput()
  await keyboard('[ArrowRight]rey')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeffrey', lastName: 'Bezos' },
    ])
  )

  await keyboard('[Enter]')
  await waitFor(() =>
    expect(data.current).toEqual([
      { firstName: 'Elon', lastName: 'Musk' },
      { firstName: 'Jeffrey', lastName: 'Bezos' },
      {},
    ])
  )
})
