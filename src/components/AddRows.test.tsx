import React from 'react'
import '@testing-library/jest-dom'
import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AddRows } from './AddRows'

test('Has correct classes', () => {
  render(<AddRows addRows={() => null} />)
  const button = screen.getByRole('button')
  const input = screen.getByRole('spinbutton')

  expect(button).toHaveClass('dsg-add-row-btn')
  expect(input).toHaveClass('dsg-add-row-input')
})

test('Calls addRows', () => {
  const addRows = jest.fn()
  render(<AddRows addRows={addRows} />)
  const button = screen.getByRole('button')
  const input = screen.getByRole('spinbutton')

  userEvent.click(button)
  expect(addRows).toHaveBeenLastCalledWith(1)

  userEvent.type(input, '{selectall}5')
  userEvent.click(button)
  expect(addRows).toHaveBeenLastCalledWith(5)

  userEvent.type(input, '{selectall}{backspace}{enter}')
  expect(addRows).toHaveBeenLastCalledWith(1)
})

test('Resets on blur when value is invalid', async () => {
  render(<AddRows addRows={() => null} />)
  const input = screen.getByRole('spinbutton') as HTMLInputElement
  // Force the input to be of type "text" to test what happens if the user types in non-number characters
  input.type = 'text'

  fireEvent.change(input, { target: { value: '' } })
  fireEvent.blur(input)
  await waitFor(() => expect(input.value).toBe('1'))

  input.type = 'text'
  fireEvent.change(input, { target: { value: '456xyz' } })
  fireEvent.blur(input)
  await waitFor(() => expect(input.value).toBe('456'))

  input.type = 'text'
  fireEvent.change(input, { target: { value: 'abc' } })
  fireEvent.blur(input)
  await waitFor(() => expect(input.value).toBe('1'))
})
