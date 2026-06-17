import React, { FC, useRef, useState } from 'react'
import { AddRowsComponentProps } from '../types'

const parseAddRowsInput = (rawValue: string) =>
  Math.max(1, Math.round(parseInt(rawValue) || 0))

export const createAddRowsComponent =
  (
    translationKeys: { button?: string; unit?: string } = {}
  ): FC<AddRowsComponentProps> =>
  // eslint-disable-next-line react/display-name
  ({ addRows }) => {
    const [value, setValue] = useState<number>(1)
    const [rawValue, setRawValue] = useState<string>(String(value))
    const valueRef = useRef(value)

    valueRef.current = value

    return (
      <div className="dsg-add-row">
        <button
          type="button"
          className="dsg-add-row-btn"
          onClick={() => addRows(valueRef.current)}
        >
          {translationKeys.button ?? 'Add'}
        </button>{' '}
        <input
          className="dsg-add-row-input"
          value={rawValue}
          onBlur={() => {
            setRawValue(String(valueRef.current))
          }}
          type="number"
          min={1}
          onChange={(e) => {
            const nextValue = parseAddRowsInput(e.target.value)

            valueRef.current = nextValue
            setRawValue(e.target.value)
            setValue(nextValue)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              addRows(valueRef.current)
            }
          }}
        />{' '}
        {translationKeys.unit ?? 'rows'}
      </div>
    )
  }

export const AddRows = createAddRowsComponent()

AddRows.displayName = 'AddRows'
