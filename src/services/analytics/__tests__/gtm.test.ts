import { gtmTrackPageview, gtmSetChainId } from '../gtm'

describe('gtm', () => {
  afterEach(() => {
    delete window.gtag
  })

  it('sends page views without the query string', () => {
    const gtag = jest.fn()
    window.gtag = gtag
    gtmSetChainId('1')

    gtmTrackPageview('/transactions/tx')

    expect(gtag).toHaveBeenCalledWith(
      'event',
      'page_view',
      expect.objectContaining({
        chainId: '1',
        page_path: '/transactions/tx',
        page_location: `${location.origin}/transactions/tx`,
      }),
    )
    expect(JSON.stringify(gtag.mock.calls)).not.toContain('?')
  })

  it('does nothing when gtag is not loaded', () => {
    expect(() => gtmTrackPageview('/balances')).not.toThrow()
  })
})
