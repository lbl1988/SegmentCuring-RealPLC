using Microsoft.Extensions.Logging.Abstractions;
using SegmentCuring.Curing;
using Xunit;

namespace SegmentCuring.Tests;

public class BatchTraceTests
{
    [Fact]
    public async Task CompletedBatchOwnsSegmentsAndReviewIsAtomic()
    {
        var dir = Directory.CreateTempSubdirectory("curing-test-");
        try
        {
            var store = new CuringStore(Path.Combine(dir.FullName, "test.db"));
            var service = new CuringMonitorService(new CuringSimulationDriver(1, 60),
                store, NullLogger<CuringMonitorService>.Instance);
            await service.InitializeAsync();
            var oldBatch = service.Chambers.Single().BatchNo;
            await service.PollOnceAsync(720);
            Assert.NotEqual(oldBatch, service.Chambers.Single().BatchNo);
            var segments = await store.QuerySegmentsAsync();
            Assert.Equal(6, segments.Count);
            Assert.All(segments, s => Assert.Equal(oldBatch, s.BatchNo));
            var rows = await store.QueryQualityAsync();
            Assert.Equal(6, rows.Count);
            var row = rows.First();
            var now = DateTimeOffset.UtcNow;
            await store.ReviewQualityAsync(row.Id, row.SegmentNo, "tester", now, "退回返工");
            await Assert.ThrowsAsync<InvalidOperationException>(() =>
                store.ReviewQualityAsync(row.Id, row.SegmentNo, "stale", now, "放行"));
            Assert.Equal("返工", (await store.GetSegmentAsync(row.SegmentNo))!.Status);
            Assert.Single(await store.QueryQualityReviewLogsAsync(segmentNo: row.SegmentNo));
            await store.ReviewQualityAsync(row.Id, row.SegmentNo, "engineer", now, "放行",
                expectedResult: "退回返工");
            Assert.Equal("合格", (await store.GetSegmentAsync(row.SegmentNo))!.Status);
            Assert.Equal(2, (await store.QueryQualityReviewLogsAsync(segmentNo: row.SegmentNo)).Count);
        }
        finally
        {
            Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
            dir.Delete(true);
        }
    }
}
