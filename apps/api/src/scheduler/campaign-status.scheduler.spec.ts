import { CampaignStatusScheduler } from './campaign-status.scheduler';

describe('CampaignStatusScheduler', () => {
  it('updates offer and ad statuses', async () => {
    const prismaMock = {
      offer: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      adCampaign: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    } as any;

    const scheduler = new CampaignStatusScheduler(prismaMock);
    await scheduler.syncCampaignStatus();

    expect(prismaMock.offer.updateMany).toHaveBeenCalledTimes(2);
    expect(prismaMock.adCampaign.updateMany).toHaveBeenCalledTimes(2);
  });
});
