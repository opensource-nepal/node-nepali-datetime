/**
 * dateConverter.ts
 *
 * This module provides functions for converting dates between the English (Gregorian) and Nepali calendars.
 * It includes functions for converting English to Nepali dates, Nepali to English dates, and validating date ranges.
 * The conversion is based on the official Nepali calendar data and reference date.
 *
 * Functions:
 *
 * - `englishToNepali(year: number, month: number, day: number): [number, number, number]`
 *   Converts a given English (Gregorian) date to Nepali date.
 *
 * - `nepaliToEnglish(year: number, month: number, day: number): [number, number, number]`
 *   Converts a given Nepali date to English (Gregorian) date.
 *
 * - `DateOutOfRangeError`
 *   Custom error class thrown when a date is out of the valid range.
 *
 * - Other helper functions and constants for date calculations and validations.
 *
 * Usage Example:
 *
 * ```typescript
 * import dateConverter from './dateConverter';
 *
 * const [npYear, npMonth, npDay] = dateConverter.englishToNepali(2023, 5, 27);
 * console.log(`Nepali Date: ${npYear}-${npMonth}-${npDay}`);
 *
 * const [enYear, enMonth, enDay] = dateConverter.nepaliToEnglish(2080, 2, 15);
 * console.log(`English Date: ${enYear}-${enMonth}-${enDay}`);
 * ```
 *
 * Note: The `month` parameter in the public API is 0-indexed (0-11),
 * matching JavaScript's Date.getMonth() convention.
 */
import {
    NP_INITIAL_YEAR,
    REFERENCE_EN_DATE,
    EN_MONTHS,
    EN_LEAP_YEAR_MONTHS,
    NP_MONTHS_DATA,
} from './constants'

/**
 * Custom error class for representing date out of range error.
 */
class DateOutOfRangeError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'DateOutOfRangeError'
    }
}

/*
 * utility methods */

/**
 * Returns the minimum valid year for date conversion.
 * @returns The minimum valid year for date conversion.
 */
const enMinYear = (): number => {
    return REFERENCE_EN_DATE[0] + 1
}

/**
 * Returns the maximum valid year for date conversion.
 * @returns The maximum valid year for date conversion.
 */
const enMaxYear = (): number => {
    return REFERENCE_EN_DATE[0] + NP_MONTHS_DATA.length - 1
}

/**
 * Returns the minimum valid year for date conversion.
 * @returns The minimum valid year for date conversion.
 */
const npMinYear = (): number => {
    return NP_INITIAL_YEAR
}

/**
 * Returns the maximum valid year for date conversion.
 * @returns The maximum valid year for date conversion.
 */
const npMaxYear = (): number => {
    return NP_INITIAL_YEAR + NP_MONTHS_DATA.length - 1
}

/**
 * Checks if a given year is a leap year in English calendar.
 * @param year - The year to check.
 * @returns A boolean indicating whether the year is a leap year.
 */
const _isLeapYear = (year: number): boolean => {
    return year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0)
}

/**
 * Returns the number of days in each month of a given year in English calendar.
 * @param year - The year for which to retrieve the months.
 * @returns An array containing the number of days in each month of the year.
 */
const _getEnMonths = (year: number): readonly number[] => {
    return _isLeapYear(year) ? EN_LEAP_YEAR_MONTHS : EN_MONTHS
}

const _daysInEnglishYear = (year: number) => (_isLeapYear(year) ? 366 : 365)

// Convert a zero-based month and one-based day to days since the start of the year.
function _dayIndex(months: readonly number[], month: number, day: number): number {
    if (
        !Number.isInteger(month) ||
        month < 0 ||
        month >= months.length ||
        !Number.isInteger(day) ||
        day < 1 ||
        day > months[month]
    ) {
        throw new DateOutOfRangeError('Date out of range')
    }

    let index = day - 1
    for (let i = 0; i < month; i++) {
        index += months[i]
    }
    return index
}

function _dateFromDayIndex(
    year: number,
    months: readonly number[],
    index: number
): [number, number, number] {
    let month = 0
    while (index >= months[month]) {
        index -= months[month]
        month++
    }
    return [year, month, index + 1]
}

// Each BS year starts in April and overlaps two Gregorian years. Its start
// moves by the difference between the preceding BS and Gregorian year lengths.
function _getBaisakhOffsets(): readonly number[] {
    const [year, month, day] = REFERENCE_EN_DATE
    let offset = _dayIndex(_getEnMonths(year), month - 1, day)
    return NP_MONTHS_DATA.map(([, days], i) => {
        const start = offset
        offset += days - _daysInEnglishYear(year + i)
        return start
    })
}

// Days from January 1 to Baisakh 1, indexed like NP_MONTHS_DATA.
const BAISAKH_OFFSETS = _getBaisakhOffsets()

/**
 * Converts an English date to Nepali date.
 * @param year - The year in English calendar.
 * @param month - The month in English calendar. Starting from 0, 0 for January.
 * @param day - The day in English calendar.
 * @returns The corresponding Nepali date as an array of [year, month, day].
 * @throws {DateOutOfRangeError} If the provided date is out of range.
 */
function englishToNepali(
    year: number,
    month: number,
    day: number
): [number, number, number] {
    if (!Number.isInteger(year) || year < enMinYear() || year > enMaxYear()) {
        throw new DateOutOfRangeError('Date out of range')
    }

    let yearIndex = year - REFERENCE_EN_DATE[0]
    let index = _dayIndex(_getEnMonths(year), month, day) - BAISAKH_OFFSETS[yearIndex]
    if (index < 0) {
        // Before Baisakh 1 the date belongs to the preceding BS year.
        yearIndex--
        index += NP_MONTHS_DATA[yearIndex][1]
    }
    return _dateFromDayIndex(
        NP_INITIAL_YEAR + yearIndex,
        NP_MONTHS_DATA[yearIndex][0],
        index
    )
}

/**
 * Converts a Nepali date to the corresponding English date.
 * @param year - The year in Nepali calendar.
 * @param month - The month in Nepali calendar. Starting from 0, 0 for Baishakh.
 * @param day - The day in Nepali calendar.
 * @returns An array containing the corresponding English year, month, and day.
 * @throws {DateOutOfRangeError} If the provided Nepali date is out of range.
 */
const nepaliToEnglish = (
    year: number,
    month: number,
    day: number
): [number, number, number] => {
    if (!Number.isInteger(year) || year < npMinYear() || year > npMaxYear()) {
        throw new DateOutOfRangeError('Date out of range')
    }

    const yearIndex = year - NP_INITIAL_YEAR
    let enYear = REFERENCE_EN_DATE[0] + yearIndex
    const months = NP_MONTHS_DATA[yearIndex][0]
    let index = BAISAKH_OFFSETS[yearIndex] + _dayIndex(months, month, day)
    const days = _daysInEnglishYear(enYear)
    if (index >= days) {
        index -= days
        enYear++
    }
    return _dateFromDayIndex(enYear, _getEnMonths(enYear), index)
}

export default {
    enMinYear,
    enMaxYear,
    npMinYear,
    npMaxYear,
    englishToNepali,
    nepaliToEnglish,
}
