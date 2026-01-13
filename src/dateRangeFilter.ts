import powerbi from "powerbi-visuals-api";
import { AdvancedFilter, IFilterColumnTarget } from "powerbi-models";
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;
import FilterAction = powerbi.FilterAction;

export class DateRangeFilter {
    private host: IVisualHost;

    constructor(host: IVisualHost) {
        this.host = host;
    }

    public applyDateRangeFilter(
        fromDate: Date | null,
        toDate: Date | null,
        dateColumn: DataViewCategoryColumn
    ): void {
        if (!dateColumn || !dateColumn.source) {
            return;
        }

        // Define filter target
        const target: IFilterColumnTarget = {
            table: dateColumn.source.queryName.substr(0, dateColumn.source.queryName.indexOf('.')),
            column: dateColumn.source.displayName
        };

        // Build conditions array
        const conditions: any[] = [];

        if (fromDate) {
            conditions.push({
                operator: "GreaterThanOrEqual",
                value: fromDate.toISOString()
            });
        }

        if (toDate) {
            // Set to end of day for "To" date
            const endOfDay = new Date(toDate);
            endOfDay.setHours(23, 59, 59, 999);
            conditions.push({
                operator: "LessThanOrEqual",
                value: endOfDay.toISOString()
            });
        }

        // Create and apply filter
        if (conditions.length > 0) {
            const filter = new AdvancedFilter(
                target,
                "And",
                ...conditions
            );

            this.host.applyJsonFilter(
                filter,
                "general",
                "filter",
                FilterAction.merge
            );
        } else {
            // Clear filter if no dates selected
            this.host.applyJsonFilter(
                null,
                "general",
                "filter",
                FilterAction.remove
            );
        }
    }
}
