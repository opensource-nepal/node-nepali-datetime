import assert from 'node:assert/strict'
import NepaliDate from 'nepali-datetime'
import dateConverter from 'nepali-datetime/dateConverter'

// Exercise both public exports with the same 1,024 dates from 1988 to 2024.
// Prepare inputs outside the timed loops so formatting does not include parsing.
const format = 'YYYY-MM-DD'
const inputs = Array.from({ length: 1024 }, (_, i) => {
    const day = new Date(Date.UTC(1988, 0, 1 + 13 * i))
    const ad = [day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()]
    const bs = dateConverter.englishToNepali(...ad)
    assert.deepEqual(dateConverter.nepaliToEnglish(...bs), ad)
    const date = new NepaliDate(...bs)
    const text = date.format(format)
    assert.equal(new NepaliDate(text).getTime(), date.getTime())
    return { ad, bs, date, text }
})

function measure(name, rounds, operation) {
    const warmups = 3
    const samples = []
    let expected
    for (let pass = 0; pass < warmups + 9; pass++) {
        let checksum = 0
        const start = performance.now()
        for (let round = 0; round < rounds; round++) {
            for (const input of inputs) {
                checksum = (checksum + operation(input)) | 0
            }
        }
        const elapsed = performance.now() - start
        if (pass === 0) expected = checksum
        assert.equal(checksum, expected, name)
        if (pass >= warmups) samples.push((elapsed * 1e6) / (rounds * inputs.length))
    }
    samples.sort((a, b) => a - b)
    const median = samples[Math.floor(samples.length / 2)]
    console.log(`${name}: ${median.toFixed(1)} ns/op (checksum ${expected})`)
}

function dateKey([year, month, day]) {
    return (year * 12 + month) * 32 + day
}

measure('AD to BS', 128, ({ ad }) => dateKey(dateConverter.englishToNepali(...ad)))
measure('BS to AD', 128, ({ bs }) => dateKey(dateConverter.nepaliToEnglish(...bs)))
measure('Parse BS', 32, ({ text }) => new NepaliDate(text).getTime())
measure('Format BS', 32, ({ date }) => date.format(format).charCodeAt(9))
measure('Format Nepali', 32, ({ date }) => date.formatNepali(format).charCodeAt(9))
