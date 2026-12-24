import dateConverter from '../src/dateConverter'
import NepaliDate from '../src/NepaliDate'
import NepalTimezoneDate from '../src/NepalTimezoneDate'
import { ValidationError } from '../src/validators'

describe('NepaliDate', () => {
    it('should throw error if initializes from invalid object', () => {
        expect(() => {
            const _ = new NepaliDate({} as string)
        }).toThrow('Invalid date argument')
    })

    it('should throw error if initializes from invalid object: boolean', () => {
        expect(() => {
            const _ = new NepaliDate(true as unknown as number)
        }).toThrow('Invalid date argument')
    })

    it('should throw error if initializes from null', () => {
        expect(() => {
            const _ = new NepaliDate(null as unknown as string)
        }).toThrow('Invalid date argument')
    })

    it('should throw error if initializes from undefined', () => {
        expect(() => {
            const _ = new NepaliDate(undefined as unknown as number)
        }).toThrow('Invalid date argument')
    })

    it('should throw error if initializes from invalid date as string', () => {
        expect(() => {
            const _ = new NepaliDate('hello')
        }).toThrow('Invalid date')
    })

    it('should initialize from full date and time params', () => {
        const n = new NepaliDate(2080, 2, 26, 21, 2, 23, 689)
        expect(n.toString()).toBe('2080-03-26 21:02:23.689')
    })

    it('should initialize from year and month params', () => {
        const n = new NepaliDate(2080, 2)
        expect(n.toString()).toBe('2080-03-01 00:00:00')
    })

    it('should initialize from another NepaliDate object', () => {
        const n1 = new NepaliDate(2080, 2, 26, 21, 2, 23, 689)
        const n2 = new NepaliDate(n1)
        expect(n2.toString()).toBe('2080-03-26 21:02:23.689')
    })

    it('preserves the second occurrence of a repeated Kathmandu time when copied', () => {
        // 23:50 occurred twice when Kathmandu moved from +05:41:16 to +05:30.
        const instant = Date.parse('1919-12-31T18:20:00.123Z')
        const original = new NepaliDate(new NepalTimezoneDate(instant))
        const copy = new NepaliDate(original)
        expect(copy.getTime()).toBe(instant)
        expect(copy.getDateObject()).not.toBe(original.getDateObject())
    })

    /* date format parsing tests */

    it('should initialize by parsing string with given format', () => {
        const n1 = new NepaliDate('2042/08/12 14-05-23.789', 'YYYY/MM/DD HH-mm-ss.SSS')
        expect(n1.toString()).toBe('2042-08-12 14:05:23.789')
    })

    it('should initialize by parsing year string with default month, day and time params', () => {
        const n1 = new NepaliDate('2042', 'YYYY')
        expect(n1.toString()).toBe('2042-01-01 00:00:00')
    })

    it('should throw error if year component is missed during parsing', () => {
        expect(() => {
            const _ = new NepaliDate('08/12 14-05-23.789', 'MM/DD HH-mm-ss.SSS')
        }).toThrow('Date out of range')
    })

    it('should initialize by parsing Nepali Date string in Devanagari with given format', () => {
        const n1 = NepaliDate.parseNepaliFormat(
            '२०८०/०८/१२ १४-०५-२३.७८९',
            'YYYY/MM/DD HH-mm-ss.SSS'
        )
        expect(n1.toString()).toBe('2080-08-12 14:05:23.789')
    })

    it('should initialize by parsing English Date string with given format', () => {
        const n1 = NepaliDate.parseEnglishDate(
            '2024 August 13 14-05-23.789',
            'YYYY MMMM DD HH-mm-ss.SSS'
        )
        expect(n1.toString()).toBe('2081-04-29 14:05:23.789')
    })

    it("should initialize by parsing English Date's year string with default month, day and time params", () => {
        const n1 = NepaliDate.parseEnglishDate('2024', 'YYYY')
        expect(n1.toString()).toBe('2080-09-16 00:00:00')
    })

    it("should throw error if English Date's year component is missed during parsing", () => {
        expect(() => {
            const _ = NepaliDate.parseEnglishDate(
                '08/13 14-05-23.789',
                'MM/DD HH-mm-ss.SSS'
            )
        }).toThrow('Date out of range')
    })

    it('checks for nepali date validity', () => {
        // 373314600000
        // Fri Oct 30 1981 18:30:00 GMT+0000
        // Sat Oct 31 1981 00:00:00 GMT+0530 (Nepal Time)
        const n = new NepaliDate(new Date(373314600000))
        expect(n.toString()).toBe('2038-07-15 00:00:00')
        expect(n.getYear()).toBe(2038)
        expect(n.getEnglishYear()).toBe(1981)
        expect(n.getMonth()).toBe(6)
        expect(n.getEnglishMonth()).toBe(9)
        expect(n.getDate()).toBe(15)
        expect(n.getEnglishDate()).toBe(31)
        expect(n.getDateObject().getUTCDate()).toEqual(30)
        expect(n.getDay()).toBe(6)
    })

    it('checks parser for date only', () => {
        const n = new NepaliDate('2038-07-15')
        expect(n.toString()).toBe('2038-07-15 00:00:00')

        const n2 = new NepaliDate('2075.03.22')
        expect(n2.toString()).toBe('2075-03-22 00:00:00')
        expect(n2.getDateObject().toISOString()).toEqual('2018-07-05T18:15:00.000Z')
        expect(n2.getEnglishYear()).toBe(2018)
        expect(n2.getEnglishMonth()).toBe(6)
        expect(n2.getEnglishDate()).toBe(6)
    })

    it('checks parser for date and time', () => {
        const n = new NepaliDate('2080-07-15 7:18')
        expect(n.toString()).toBe('2080-07-15 07:18:00')
        expect(n.getHours()).toBe(7)
        expect(n.getMinutes()).toBe(18)
        expect(n.getSeconds()).toBe(0)
        expect(n.getMilliseconds()).toBe(0)

        const n1 = new NepaliDate('2080-07-15 17:07:1.888')
        expect(n1.toString()).toBe('2080-07-15 17:07:01.888')
        expect(n1.getHours()).toBe(17)
        expect(n1.getMinutes()).toBe(7)
        expect(n1.getSeconds()).toBe(1)
        expect(n1.getMilliseconds()).toBe(888)
    })

    it('checks format', () => {
        const n = new NepaliDate('2038-07-15')
        expect(n.formatNepali('YYYY/MM/DD')).toBe('२०३८/०७/१५')
        expect(n.formatNepali('YY-M-D')).toBe('३८-७-१५')
        expect(n.format('YYYY-MM-DD')).toBe('2038-07-15')
        expect(n.format('YY-M-D')).toBe('38-7-15')
        expect(n.formatNepali('YYYY-MMMM-ddd')).toBe('२०३८-कार्तिक-शनि')
        expect(n.format('[YYY] YYYY')).toBe('YYY 2038')
    })

    it('checks format English Date', () => {
        const n = new NepaliDate('2038-07-16')
        expect(n.formatEnglishDate('YYYY-MM-DD')).toBe('1981-11-01')
        expect(n.formatEnglishDate('YY-M-D')).toBe('81-11-1')
        expect(n.formatEnglishDate('[YYY] YYYY')).toBe('YYY 1981')
        expect(n.formatEnglishDateInNepali('YYYY/MM/DD')).toBe('१९८१/११/०१')
        expect(n.formatEnglishDateInNepali('YY-M-D')).toBe('८१-११-१')
        expect(n.formatEnglishDateInNepali('YYYY-MMMM-ddd')).toBe('१९८१-नोभेम्बर-आइत')
    })

    it('checks month, date setting', () => {
        const n = new NepaliDate(2075, 11, 3)
        expect(n.toString()).toBe('2075-12-03 00:00:00')
        n.setYear(2074)
        expect(n.toString()).toBe('2074-12-03 00:00:00')
        n.setMonth(3)
        expect(n.toString()).toBe('2074-04-03 00:00:00')
        const n2 = new NepaliDate(2075, 2, 32)
        n2.setDate(10)
        expect(n2.toString()).toBe('2075-03-10 00:00:00')
        n2.setDate(1)
        expect(n2.toString()).toBe('2075-03-01 00:00:00')
    })

    it('checks for all methods', () => {
        const d = new Date('2017-10-31T12:30:25.789Z')
        const n = new NepaliDate(d)

        expect(n.getTime()).toBe(1509453025789)
        expect(n.getDay()).toBe(2)
        expect(n.getHours()).toBe(18)
        expect(n.getMinutes()).toBe(15)
        expect(n.getSeconds()).toBe(25)
        expect(n.getMilliseconds()).toBe(789)
    })

    it('should set date object using setDateObject', () => {
        const d = new Date(373314600000)
        const n = new NepaliDate()
        n.setDateObject(d)
        expect(n.toString()).toBe('2038-07-15 00:00:00')
        expect(n.getYear()).toBe(2038)
        expect(n.getEnglishYear()).toBe(1981)
        expect(n.getMonth()).toBe(6)
        expect(n.getEnglishMonth()).toBe(9)
        expect(n.getDate()).toBe(15)
        expect(n.getEnglishDate()).toBe(31)
        expect(n.getDateObject().getUTCDate()).toEqual(30)
        expect(n.getDay()).toBe(6)
    })

    it('should be initialized from fromEnglishDate', () => {
        const n = NepaliDate.fromEnglishDate(2019, 2, 11, 3, 29, 38, 689)

        // checking nepali calendar date time
        expect(n.toString()).toBe('2075-11-27 03:29:38.689')

        // checking date object
        expect(n.getTime()).toEqual(1552254278689)
        expect(n.getDateObject().toISOString()).toEqual('2019-03-10T21:44:38.689Z')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(2019)
        expect(n.getEnglishMonth()).toBe(2)
        expect(n.getEnglishDate()).toBe(11)
        expect(n.getDay()).toBe(1)
    })

    it('should be initialized from fromEnglishDate date params only', () => {
        const n = NepaliDate.fromEnglishDate(2019, 2, 11)

        // checking nepali calendar date time
        expect(n.toString()).toBe('2075-11-27 00:00:00')

        // checking date object
        expect(n.getTime()).toEqual(1552241700000)
        expect(n.getDateObject().toISOString()).toEqual('2019-03-10T18:15:00.000Z')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(2019)
        expect(n.getEnglishMonth()).toBe(2)
        expect(n.getEnglishDate()).toBe(11)
        expect(n.getDay()).toBe(1)
    })

    it('should be initialized from fromEnglishDate for +5:30 timezone', () => {
        const n = NepaliDate.fromEnglishDate(1944, 2, 11, 3, 29, 38, 689)

        // checking nepali calendar date time
        expect(n.toString()).toBe('2000-11-28 03:29:38.689')

        // checking date object
        expect(n.getTime()).toEqual(-814500021311)
        expect(n.getDateObject().toISOString()).toEqual('1944-03-10T21:59:38.689Z')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1944)
        expect(n.getEnglishMonth()).toBe(2)
        expect(n.getEnglishDate()).toBe(11)
        expect(n.getDay()).toBe(6)
    })
})

describe('NepaliDate parsing on initialization', () => {
    it('should throw error if invalid date format is given', () => {
        expect(() => {
            const _ = new NepaliDate('YYYY-MM-DD')
        }).toThrow('Invalid date')
    })

    it('should throw error if invalid date format is given', () => {
        expect(() => {
            const _ = new NepaliDate('2080-03-26 HH:SS:MM')
        }).toThrow('Invalid time')
    })

    it('should parse both date and time', () => {
        const n = new NepaliDate('2080-03-26 18:15:24')
        expect(n.toString()).toBe('2080-03-26 18:15:24')
    })

    it('should parse without time', () => {
        const n = new NepaliDate('2080-03-26')
        expect(n.toString()).toBe('2080-03-26 00:00:00')
    })

    it('should parse without month and date and times', () => {
        const n = new NepaliDate('2080')
        expect(n.toString()).toBe('2080-01-01 00:00:00')
    })

    it('should parse without minute and seconds', () => {
        const n = new NepaliDate('2080-03-26 14')
        expect(n.toString()).toBe('2080-03-26 14:00:00')
    })

    it('should parse both date and time with milliseconds', () => {
        const n = new NepaliDate('2080-03-26 18:15:24.689')
        expect(n.toString()).toBe('2080-03-26 18:15:24.689')
    })

    it('should parse both date and time ignoring invalid milliseconds', () => {
        const n = new NepaliDate('2080-03-26 18:15:24.hello')
        expect(n.toString()).toBe('2080-03-26 18:15:24')
    })
})

describe('NepaliDate with Time feature initialization', () => {
    // Test case for time support
    it('should support hours', () => {
        const n = new NepaliDate(2080, 1, 12, 1)
        expect(n.getHours()).toBe(1)
        expect(n.getMinutes()).toBe(0)
        expect(n.getSeconds()).toBe(0)
        expect(n.getMilliseconds()).toBe(0)
    })

    it('should support minutes', () => {
        const n = new NepaliDate(2080, 1, 12, 1, 2)
        expect(n.getHours()).toBe(1)
        expect(n.getMinutes()).toBe(2)
        expect(n.getSeconds()).toBe(0)
        expect(n.getMilliseconds()).toBe(0)
    })

    it('should support seconds', () => {
        const n = new NepaliDate(2080, 1, 12, 1, 2, 3)
        expect(n.getHours()).toBe(1)
        expect(n.getMinutes()).toBe(2)
        expect(n.getSeconds()).toBe(3)
        expect(n.getMilliseconds()).toBe(0)
    })

    it('should support milliseconds', () => {
        const n = new NepaliDate(2080, 1, 12, 1, 2, 3, 4)
        expect(n.getHours()).toBe(1)
        expect(n.getMinutes()).toBe(2)
        expect(n.getSeconds()).toBe(3)
        expect(n.getMilliseconds()).toBe(4)
    })

    // Test case for valid time components
    it('should not throw an error for valid time components', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 30
        const second = 45
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).not.toThrow()
    })

    // Test cases for invalid time components
    it('should throw a ValidationError for invalid hour', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 24
        const minute = 30
        const second = 45
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Hour should be in the range 0-23'))
    })

    it('should throw a ValidationError for invalid negative hour', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = -1
        const minute = 30
        const second = 45
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Hour should be in the range 0-23'))
    })

    it('should throw a ValidationError for invalid minute', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 60
        const second = 45
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Minute should be in the range 0-59'))
    })

    it('should throw a ValidationError for invalid negative minute', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = -1
        const second = 45
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Minute should be in the range 0-59'))
    })

    it('should throw a ValidationError for invalid second', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 30
        const second = 60
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Second should be in the range 0-59'))
    })

    it('should throw a ValidationError for invalid negative second', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 30
        const second = -1
        const ms = 500

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Second should be in the range 0-59'))
    })

    it('should throw a ValidationError for invalid millisecond', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 30
        const second = 45
        const ms = 1000

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Millisecond should be in the range 0-999'))
    })

    it('should throw a ValidationError for invalid negative millisecond', () => {
        const [year, month, day] = [2080, 1, 12]
        const hour = 12
        const minute = 30
        const second = 45
        const ms = -1

        expect(() => {
            const _ = new NepaliDate(year, month, day, hour, minute, second, ms)
        }).toThrow(new ValidationError('Millisecond should be in the range 0-999'))
    })

    // timezone support

    it('should set the Nepali hours and minutes from a given time when running on a different timezone system', () => {
        const t = 1686501122598 // Sun Jun 11 2023 22:17:02 GMT+0545 (Nepal Time)
        const n = new NepaliDate(t)

        expect(n.getHours()).toBe(22)
        expect(n.getMinutes()).toBe(17)
    })

    it('should set the unix timestamp from a given nepali params when running on a different timezone system', () => {
        const n = new NepaliDate(2080, 1, 28, 22, 17, 2, 598)

        expect(n.getTime()).toBe(1686501122598) // Sun Jun 11 2023 22:17:02 GMT+0545 (Nepal Time)
        expect(n.getHours()).toBe(22)
        expect(n.getMinutes()).toBe(17)
    })

    it('should support date and time params of past year with GMT+5:30', () => {
        // -807708794322
        // Sun May 28 1944 12:26:45 GMT+0000
        // Sun May 28 1944 17:56:45 GMT+0530 (Nepal Time)

        const n = new NepaliDate(2001, 1, 15, 17, 56, 45, 678)

        // checking timestamp
        expect(n.getTime()).toBe(-807708794322)

        // checking nepali calendar date
        expect(n.toString()).toBe('2001-02-15 17:56:45.678')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1944)
        expect(n.getEnglishMonth()).toBe(4)
        expect(n.getEnglishDate()).toBe(28)
        expect(n.getDay()).toBe(0)
    })

    it('should support timestamp of past year with GMT+5:30', () => {
        // -807708794322
        // Sun May 28 1944 12:26:45 GMT+0000
        // Sun May 28 1944 17:56:45 GMT+0530 (Nepal Time)

        const n = new NepaliDate(-807708794322)

        // checking timestamp
        expect(n.getTime()).toBe(-807708794322)

        // checking nepali calendar date
        expect(n.toString()).toBe('2001-02-15 17:56:45.678')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1944)
        expect(n.getEnglishMonth()).toBe(4)
        expect(n.getEnglishDate()).toBe(28)
        expect(n.getDay()).toBe(0)
    })

    it('should support date and time of recent year with GMT+5:45', () => {
        // 1685362305678
        // Mon May 29 2023 12:11:45 GMT+0000
        // Mon May 29 2023 17:56:45 GMT+0545 (Nepal Time)

        const n = new NepaliDate(2080, 1, 15, 17, 56, 45, 678)

        // checking timestamp
        expect(n.getTime()).toBe(1685362305678)

        // checking nepali calendar date
        expect(n.toString()).toBe('2080-02-15 17:56:45.678')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(2023)
        expect(n.getEnglishMonth()).toBe(4)
        expect(n.getEnglishDate()).toBe(29)
        expect(n.getDay()).toBe(1)
    })

    it('should support timestamp of recent year with GMT+5:45', () => {
        // 1685362305678
        // Mon May 29 2023 12:11:45 GMT+0000
        // Mon May 29 2023 17:56:45 GMT+0545 (Nepal Time)

        const n = new NepaliDate(1685362305678)

        // checking timestamp
        expect(n.getTime()).toBe(1685362305678)

        // checking nepali calendar date
        expect(n.toString()).toBe('2080-02-15 17:56:45.678')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(2023)
        expect(n.getEnglishMonth()).toBe(4)
        expect(n.getEnglishDate()).toBe(29)
        expect(n.getDay()).toBe(1)
    })

    it('should support date and time of edge of GMT+5:45', () => {
        // 504901800000
        // Tue Dec 31 1985 18:30:00 GMT+0000
        // Wed Jan 1 1986 00:15:00 GMT+05:45 (Nepal Time)

        const n = new NepaliDate(2042, 8, 17, 0, 0)

        // checking timestamp
        expect(n.getTime()).toBe(504901800000)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-17 00:15:00')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1986)
        expect(n.getEnglishMonth()).toBe(0)
        expect(n.getEnglishDate()).toBe(1)
        expect(n.getDay()).toBe(3)
    })

    it('should support timestamp of edge of GMT+5:45', () => {
        // 504901800000
        // Tue Dec 31 1985 18:30:00 GMT+0000
        // Wed Jan 1 1986 00:15:00 GMT+05:45 (Nepal Time)

        const n = new NepaliDate(504901800000)

        // checking timestamp
        expect(n.getTime()).toBe(504901800000)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-17 00:15:00')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1986)
        expect(n.getEnglishMonth()).toBe(0)
        expect(n.getEnglishDate()).toBe(1)
        expect(n.getDay()).toBe(3)
    })

    it('should support date and time of edge of GMT+5:30', () => {
        // 504901799999
        // Tue Dec 31 1985 18:29:59.999 GMT+0000
        // Tue Dec 31 1985 23:59:59.999 GMT+05:30 (Nepal Time)

        const n = new NepaliDate(2042, 8, 16, 23, 59, 59, 999)

        // checking timestamp
        expect(n.getTime()).toBe(504901799999)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-16 23:59:59.999')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1985)
        expect(n.getEnglishMonth()).toBe(11)
        expect(n.getEnglishDate()).toBe(31)
        expect(n.getDay()).toBe(2)
    })

    it('should support timestamp of edge of GMT+5:30', () => {
        // 504901799999
        // Tue Dec 31 1985 18:29:59.999 GMT+0000
        // Tue Dec 31 1985 23:59:59.999 GMT+05:30 (Nepal Time)

        const n = new NepaliDate(504901799999)

        // checking timestamp
        expect(n.getTime()).toBe(504901799999)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-16 23:59:59.999')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1985)
        expect(n.getEnglishMonth()).toBe(11)
        expect(n.getEnglishDate()).toBe(31)
        expect(n.getDay()).toBe(2)
    })

    it('should support date and time of edge of GMT+5:45 after 15 minutes', () => {
        // 504901860000
        // Tue Dec 31 1985 18:31:00 GMT+0000
        // Wed Jan 1 1986 00:16:00 GMT+05:45 (Nepal Time)

        const n = new NepaliDate(2042, 8, 17, 0, 16)

        // checking timestamp
        expect(n.getTime()).toBe(504901860000)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-17 00:16:00')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1986)
        expect(n.getEnglishMonth()).toBe(0)
        expect(n.getEnglishDate()).toBe(1)
        expect(n.getDay()).toBe(3)
    })

    it('should support timestamp of edge of GMT+5:45 after 15 minutes', () => {
        // 504901860000
        // Tue Dec 31 1985 18:31:00 GMT+0000
        // Wed Jan 1 1986 00:16:00 GMT+05:45 (Nepal Time)

        const n = new NepaliDate(504901860000)

        // checking timestamp
        expect(n.getTime()).toBe(504901860000)

        // checking nepali calendar date
        expect(n.toString()).toBe('2042-09-17 00:16:00')

        // checking english calendar date
        expect(n.getEnglishYear()).toBe(1986)
        expect(n.getEnglishMonth()).toBe(0)
        expect(n.getEnglishDate()).toBe(1)
        expect(n.getDay()).toBe(3)
    })
})

describe('NepaliDate with Time feature: set methods', () => {
    let nepaliDate: NepaliDate

    beforeEach(() => {
        nepaliDate = new NepaliDate()
    })

    describe('setHours', () => {
        it('should set the hour on the current date and time', () => {
            const hour = 9
            nepaliDate.setHours(hour)

            expect(nepaliDate.getHours()).toBe(hour)
        })

        it('should throw a ValidationError for invalid hour', () => {
            const invalidHour = 24
            expect(() => {
                nepaliDate.setHours(invalidHour)
            }).toThrow(new ValidationError('Hour should be in the range 0-23'))
        })
    })

    describe('setMinutes', () => {
        it('should set the minute on the current date and time', () => {
            const minute = 30
            nepaliDate.setMinutes(minute)

            expect(nepaliDate.getMinutes()).toBe(minute)
        })

        it('should throw a ValidationError for invalid minute', () => {
            const invalidMinute = 60
            expect(() => {
                nepaliDate.setMinutes(invalidMinute)
            }).toThrow(new ValidationError('Minute should be in the range 0-59'))
        })
    })

    describe('setSeconds', () => {
        it('should set the second on the current date and time', () => {
            const second = 30
            nepaliDate.setSeconds(second)

            expect(nepaliDate.getSeconds()).toBe(second)
        })

        it('should throw a ValidationError for invalid second', () => {
            const invalidSecond = 60
            expect(() => {
                nepaliDate.setSeconds(invalidSecond)
            }).toThrow(new ValidationError('Second should be in the range 0-59'))
        })
    })

    describe('setMilliseconds', () => {
        it('should set the milliseconds on the current date and time', () => {
            const milliseconds = 30
            nepaliDate.setMilliseconds(milliseconds)

            expect(nepaliDate.getMilliseconds()).toBe(milliseconds)
        })

        it('should throw a ValidationError for invalid milliseconds', () => {
            const invalidMillisecond = 1000
            expect(() => {
                nepaliDate.setMilliseconds(invalidMillisecond)
            }).toThrow(new ValidationError('Millisecond should be in the range 0-999'))
        })
    })

    describe('setTime', () => {
        it('should set the timestamp', () => {
            const timestamp = 1625097600000 // June 30, 2021 00:00:00 UTC
            nepaliDate.setTime(timestamp)
            expect(nepaliDate.getTime()).toBe(timestamp)
        })
    })
})

describe('NepaliDate.getDaysOfMonth', () => {
    it('should return the correct number of days for a valid year and month', () => {
        const days = NepaliDate.getDaysOfMonth(2081, 8)
        expect(days).toBe(29)
    })

    it('should return the correct number of days for a year 2000 and month 0', () => {
        const days = NepaliDate.getDaysOfMonth(2000, 0)
        expect(days).toBe(30)
    })

    it('returns the first historical month length', () => {
        expect(NepaliDate.getDaysOfMonth(1975, 0)).toBe(31)
    })

    it('should return the correct number of days for a year 2099 and month 11', () => {
        const days = NepaliDate.getDaysOfMonth(2099, 11)
        expect(days).toBe(30)
    })

    it('should throw an error if the year is below the valid range', () => {
        const invalidYear = dateConverter.npMinYear() - 1
        expect(() => NepaliDate.getDaysOfMonth(invalidYear, 0)).toThrow(
            'Year out of range'
        )
    })

    it('should throw an error if the year is above the valid range', () => {
        const invalidYear = dateConverter.npMaxYear() + 1
        expect(() => NepaliDate.getDaysOfMonth(invalidYear, 0)).toThrow(
            'Year out of range'
        )
    })

    it('should throw an error if the month is below 0', () => {
        const validYear = dateConverter.npMinYear()
        expect(() => NepaliDate.getDaysOfMonth(validYear, -1)).toThrow(
            'Month out of range'
        )
    })

    it('should throw an error if the month is greater than 11', () => {
        const validYear = dateConverter.npMinYear()
        expect(() => NepaliDate.getDaysOfMonth(validYear, 12)).toThrow(
            'Month out of range'
        )
    })
})

describe('NepaliDate min max supported dates', () => {
    it('minSupportedDate starts at midnight in Kathmandu on 13 April 1918', () => {
        const result = NepaliDate.minSupportedDate()

        expect(result).toBeInstanceOf(Date)
        expect(result.toISOString()).toEqual('1918-04-12T18:18:44.000Z')
        expect(new NepaliDate(result).toString()).toBe('1975-01-01 00:00:00')
        expect(() => new NepaliDate(result.getTime() - 1)).toThrow('Date out of range')
    })

    it('preserves Kathmandu wall-clock seconds when editing a pre-1920 date', () => {
        const date = new NepaliDate('1975-01-02 01:02:03.456')
        expect(date.getDateObject().toISOString()).toBe('1918-04-13T19:20:47.456Z')
        date.setMinutes(4)
        expect(date.toString()).toBe('1975-01-02 01:04:03.456')
        expect(date.getDateObject().toISOString()).toBe('1918-04-13T19:22:47.456Z')
    })

    it('maxSupportedDate starts at midnight in Kathmandu on 13 April 2043', () => {
        const result = NepaliDate.maxSupportedDate()

        expect(result).toBeInstanceOf(Date)
        expect(result.toISOString()).toEqual('2043-04-12T18:15:00.000Z')
        expect(new NepaliDate(result).toString()).toBe('2099-12-30 00:00:00')
    })

    it('keeps both calendars intact when an update is outside the table', () => {
        const last = Date.parse('2043-04-13T18:14:59.999Z')
        const date = new NepaliDate(last)
        expect(() => date.setTime(last + 1)).toThrow('Date out of range')
        expect(date.getTime()).toBe(last)
        expect(date.formatEnglishDate('YYYY-MM-DD')).toBe('2043-04-13')
        expect(date.toString()).toBe('2099-12-30 23:59:59.999')
    })

    it('minSupportedNepaliDate should return the minimum NepaliDate object', () => {
        const expectedYear = dateConverter.npMinYear()
        const result = NepaliDate.minSupportedNepaliDate()

        expect(result).toBeInstanceOf(NepaliDate)
        expect(result.getYear()).toBe(expectedYear)
        expect(result.getMonth()).toBe(0)
        expect(result.getDate()).toBe(1)
    })

    it('maxSupportedNepaliDate should return the maximum NepaliDate object', () => {
        const expectedYear = dateConverter.npMaxYear()
        const expectedMonth = 11
        const expectedDays = NepaliDate.getDaysOfMonth(expectedYear, expectedMonth)

        const result = NepaliDate.maxSupportedNepaliDate()

        expect(result).toBeInstanceOf(NepaliDate)
        expect(result.getYear()).toBe(expectedYear)
        expect(result.getMonth()).toBe(expectedMonth)
        expect(result.getDate()).toBe(expectedDays)
    })

    it('the deprecated minimum method returns the same earliest instant', () => {
        const originalWarn = console.warn
        console.warn = () => {} // hide deprecation warning
        expect(NepaliDate.minimum().toISOString()).toEqual(
            NepaliDate.minSupportedDate().toISOString()
        )
        console.warn = originalWarn
    })

    it('the deprecated maximum method returns the same final date', () => {
        const originalWarn = console.warn
        console.warn = () => {} // hide deprecation warning
        expect(NepaliDate.maximum().toISOString()).toEqual(
            NepaliDate.maxSupportedDate().toISOString()
        )
        console.warn = originalWarn
    })
})
