/**
 * dateConverter.ts
 *
 * This module provides functions for converting dates between the English (Gregorian) and Nepali calendars.
 * It includes functions for converting English to Nepali dates, Nepali to English dates, and validating date ranges.
 * The conversion uses a table of month lengths and a Gregorian reference date.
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
 * Returns the first Gregorian year, which is partial: coverage starts on April 13, 1918.
 */
function enMinYear(): number {
    return REFERENCE_EN_DATE[0]
}

/**
 * Returns the last Gregorian year, which is partial: coverage ends on April 13, 2043.
 */
function enMaxYear(): number {
    return REFERENCE_EN_DATE[0] + NP_MONTHS_DATA.length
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

/*
 * ENGLISH TO NEPALI DATE CONVERSION */

const SUPPORTED_DAYS = NP_MONTHS_DATA.reduce((total, [, days]) => total + days, 0)

/**
 * Checks if the provided English date is valid.
 * @param year - The year in English calendar.
 * @param month - The month in English calendar. Starting from 1, 1 for January.
 * @param day - The day in English calendar.
 * @returns True if the date is valid, false otherwise.
 */
const _checkEnglishDate = (year: number, month: number, day: number): boolean => {
    if (year < enMinYear() || year > enMaxYear()) return false

    if (month < 1 || month > 12) return false

    if (day < 1 || day > _getEnMonths(year)[month - 1]) return false

    return true
}

/**
 * Calculates the total number of days from the given English date.
 * @param year - The year in English calendar.
 * @param month - The month in English calendar.  Starting from 1, 1 for January.
 * @param day - The day in English calendar.
 * @returns The total number of days.
 */
const _getTotalDaysFromEnglishDate = (
    year: number,
    month: number,
    day: number
): number => {
    let total_days = year * 365 + day
    for (let i = 0; i < month - 1; i++) {
        total_days += EN_MONTHS[i]
    }

    // adding leap days (ie. leap year count)
    if (month <= 2) {
        year -= 1
    }
    total_days += Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400)

    return total_days
}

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
    const month1Indexed = month + 1

    // VALIDATION
    // checking if date is in range
    if (!_checkEnglishDate(year, month1Indexed, day)) {
        throw new DateOutOfRangeError('Date out of range')
    }

    // REFERENCE
    let np_year: number = NP_INITIAL_YEAR
    let np_month: number = 1
    let np_day: number = 1

    // DIFFERENCE
    // calculating days count from the reference date
    let difference =
        _getTotalDaysFromEnglishDate(year, month1Indexed, day) -
        _getTotalDaysFromEnglishDate(...REFERENCE_EN_DATE)
    if (difference < 0 || difference >= SUPPORTED_DAYS) {
        throw new DateOutOfRangeError('Date out of range')
    }

    // YEAR
    // Incrementing year until the difference remains less than 365
    let year_data_index: number = 0
    while (difference >= NP_MONTHS_DATA[year_data_index][1]) {
        difference -= NP_MONTHS_DATA[year_data_index][1]
        np_year += 1
        year_data_index += 1
    }

    // MONTH
    // Incrementing month until the difference remains less than next nepali month days (mostly 31)
    let i: number = 0
    while (difference >= NP_MONTHS_DATA[year_data_index][0][i]) {
        difference -= NP_MONTHS_DATA[year_data_index][0][i]
        np_month += 1
        i += 1
    }

    // DAY
    // Remaining difference is the day
    np_day += difference

    return [np_year, np_month - 1, np_day]
}

/*
 * NEPALI TO ENGLISH DATE CONVERSION */

/**
 * Checks if the provided Nepali date is valid and within the range.
 * @param year - The year in Nepali calendar.
 * @param month - The month in Nepali calendar. Starting from 1, 1 for Baishakh.
 * @param day - The day in Nepali calendar.
 * @returns True if the date is valid and within the range, false otherwise.
 */
const _checkNepaliDate = (year: number, month: number, day: number): boolean => {
    if (year < npMinYear() || year > npMaxYear()) return false

    if (month < 1 || month > 12) return false

    if (day < 1 || day > NP_MONTHS_DATA[year - NP_INITIAL_YEAR][0][month - 1])
        return false

    return true
}

/**
 * Calculates the total number of days from the Nepali reference date to the provided Nepali date.
 * @param year - The year in Nepali calendar.
 * @param month - The month in Nepali calendar. Starting from 1, 1 for Baishakh.
 * @param day - The day in Nepali calendar.
 * @returns The total number of days from the reference date to the provided Nepali date.
 */
const _getTotalDaysFromNepaliDate = (
    year: number,
    month: number,
    day: number
): number => {
    let total_days = day - 1

    const year_index = year - NP_INITIAL_YEAR
    for (let i = 0; i < month - 1; i++) {
        total_days += NP_MONTHS_DATA[year_index][0][i]
    }

    for (let i = 0; i < year_index; i++) {
        total_days += NP_MONTHS_DATA[i][1]
    }

    return total_days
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
    const month1Indexed = month + 1

    // VALIDATION
    if (!_checkNepaliDate(year, month1Indexed, day)) {
        throw new DateOutOfRangeError('Date out of range')
    }

    // REFERENCE
    // For absolute reference, moving date to Jan 1
    let [en_year, en_month, en_day] = [REFERENCE_EN_DATE[0], 1, 1]
    // Days between January 1 and the Gregorian reference date.
    const ref_year_months = _getEnMonths(en_year)
    const reference_diff: number =
        ref_year_months
            .slice(0, REFERENCE_EN_DATE[1] - 1)
            .reduce((acc, curr) => acc + curr, 0) +
        REFERENCE_EN_DATE[2] -
        1 // day - 1

    // DIFFERENCE
    // calculating days count from the reference date
    let difference: number = Math.abs(
        _getTotalDaysFromNepaliDate(year, month1Indexed, day) + reference_diff
    )

    // YEAR
    // Incrementing year until the difference remains less than 365 (or 365)
    while (
        (difference >= 366 && _isLeapYear(en_year)) ||
        (difference >= 365 && !_isLeapYear(en_year))
    ) {
        difference -= _isLeapYear(en_year) ? 366 : 365
        en_year += 1
    }

    // MONTH
    // Incrementing month until the difference remains less than next english month (mostly 31)
    const month_days: readonly number[] = _getEnMonths(en_year)
    let i = 0
    while (difference >= month_days[i]) {
        difference -= month_days[i]
        en_month += 1
        i += 1
    }

    // DAY
    // Remaining difference is the day
    en_day += difference

    return [en_year, en_month - 1, en_day]
}

export default {
    enMinYear,
    enMaxYear,
    npMinYear,
    npMaxYear,
    englishToNepali,
    nepaliToEnglish,
}
