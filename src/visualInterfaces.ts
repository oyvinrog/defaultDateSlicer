import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;

export interface DateRange {
    fromDate: Date | null;
    toDate: Date | null;
}

export interface DateSlicerViewModel {
    dateRange: DateRange;
    dateField: DataViewCategoryColumn | null;
}

export interface DatePreset {
    label: string;
    calculate: () => DateRange;
}
