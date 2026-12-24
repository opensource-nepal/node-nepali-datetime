import dateConverter from '../../src/dateConverter'

describe('dateConverter date range', () => {
    it('test for dateConverter english date range', () => {
        expect(dateConverter.enMinYear()).toBe(1918)
        expect(dateConverter.enMaxYear()).toBe(2043)
    })

    it('test for dateConverter Nepali date range', () => {
        expect(dateConverter.npMinYear()).toBe(1975)
        expect(dateConverter.npMaxYear()).toBe(2099)
    })
})

describe('dateConverter englishToNepali', () => {
    test('should throw error on max year range', () => {
        expect(() => {
            dateConverter.englishToNepali(2060, 1, 4)
        }).toThrow('Date out of range')
    })

    test('should throw error on min year range', () => {
        expect(() => {
            dateConverter.englishToNepali(1918, 3, 12)
        }).toThrow('Date out of range')
    })

    test('should throw error on min month range', () => {
        expect(() => {
            dateConverter.englishToNepali(2023, -1, 4)
        }).toThrow('Date out of range')
    })

    test('should throw error on max month range', () => {
        expect(() => {
            dateConverter.englishToNepali(2023, 12, 4)
        }).toThrow('Date out of range')
    })

    test('should throw error on min day range', () => {
        expect(() => {
            dateConverter.englishToNepali(2023, 1, 0)
        }).toThrow('Date out of range')
    })

    test('should throw error on max day range', () => {
        expect(() => {
            dateConverter.englishToNepali(2023, 1, 40)
        }).toThrow('Date out of range')
    })

    test('should return valid past Nepali date', () => {
        const [y, m, d] = dateConverter.englishToNepali(1994, 7, 13)
        expect(y).toBe(2051)
        expect(m).toBe(3)
        expect(d).toBe(29)
    })

    test('should return valid past Nepali date 2', () => {
        const [y, m, d] = dateConverter.englishToNepali(1944, 4, 28)
        expect(y).toBe(2001)
        expect(m).toBe(1)
        expect(d).toBe(15)
    })

    test('should return valid recent Nepali date', () => {
        const [y, m, d] = dateConverter.englishToNepali(2023, 0, 28)
        expect(y).toBe(2079)
        expect(m).toBe(9)
        expect(d).toBe(14)
    })

    test('should return valid future Nepali date', () => {
        const [y, m, d] = dateConverter.englishToNepali(2030, 10, 26)
        expect(y).toBe(2087)
        expect(m).toBe(7)
        expect(d).toBe(10)
    })

    test('should return valid Nepali date for min edge date', () => {
        expect(dateConverter.englishToNepali(1918, 3, 13)).toEqual([1975, 0, 1])
    })

    test('converts both sides of the 1999–2000 BS boundary', () => {
        expect(dateConverter.englishToNepali(1943, 3, 13)).toEqual([1999, 11, 31])
        expect(dateConverter.englishToNepali(1943, 3, 14)).toEqual([2000, 0, 1])
        expect(dateConverter.englishToNepali(1944, 0, 1)).toEqual([2000, 8, 17])
    })

    test('converts a Gregorian leap day before 2000 BS in both directions', () => {
        expect(dateConverter.englishToNepali(1920, 1, 29)).toEqual([1976, 10, 18])
        expect(dateConverter.nepaliToEnglish(1976, 10, 18)).toEqual([1920, 1, 29])
    })

    test('converts through the last day of 2099 BS', () => {
        expect(dateConverter.englishToNepali(2042, 11, 31)).toEqual([2099, 8, 16])
        expect(dateConverter.englishToNepali(2043, 3, 13)).toEqual([2099, 11, 30])
    })

    test('rejects dates after the last day in the table', () => {
        expect(() => dateConverter.englishToNepali(2043, 3, 14)).toThrow(
            'Date out of range'
        )
    })
})

describe('dateConverter nepaliToEnglish', () => {
    it('should throw an error on max year range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(3000, 1, 4)
        }).toThrow('Date out of range')
    })

    it('should throw an error on min year range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(1974, 11, 30)
        }).toThrow('Date out of range')
    })

    it('should throw an error on min month range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(2079, -1, 4)
        }).toThrow('Date out of range')
    })

    it('should throw an error on max month range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(2079, 12, 4)
        }).toThrow('Date out of range')
    })

    it('should throw an error on min day range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(2079, 1, 0)
        }).toThrow('Date out of range')
    })

    it('should throw an error on max day range', () => {
        expect(() => {
            dateConverter.nepaliToEnglish(2079, 1, 40)
        }).toThrow('Date out of range')
    })

    it('should return valid past English date', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2051, 3, 29)
        expect(y).toBe(1994)
        expect(m).toBe(7)
        expect(d).toBe(13)
    })

    test('should return valid past English date 2', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2001, 1, 15)
        expect(y).toBe(1944)
        expect(m).toBe(4)
        expect(d).toBe(28)
    })

    it('should return valid recent English date', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2079, 9, 14)
        expect(y).toBe(2023)
        expect(m).toBe(0)
        expect(d).toBe(28)
    })

    it('should return valid future English date', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2087, 7, 10)
        expect(y).toBe(2030)
        expect(m).toBe(10)
        expect(d).toBe(26)
    })

    it('should return valid English leap year date', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2080, 11, 15)
        expect(y).toBe(2024)
        expect(m).toBe(2)
        expect(d).toBe(28)
    })

    it('should return valid English date for min edge date', () => {
        expect(dateConverter.nepaliToEnglish(1975, 0, 1)).toEqual([1918, 3, 13])
    })

    it('converts the final day of 1999 BS and preserves the 2000 BS anchor', () => {
        expect(dateConverter.nepaliToEnglish(1999, 11, 31)).toEqual([1943, 3, 13])
        expect(dateConverter.nepaliToEnglish(2000, 0, 1)).toEqual([1943, 3, 14])
    })

    it('should return valid English date for max edge date', () => {
        const [y, m, d] = dateConverter.nepaliToEnglish(2099, 11, 30)
        expect(y).toBe(2043)
        expect(m).toBe(3)
        expect(d).toBe(13)
    })
})
