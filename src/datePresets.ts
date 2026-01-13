import { DateRange, DatePreset } from './visualInterfaces';

export class DatePresets {
    public static getPresets(): DatePreset[] {
        return [
            {
                label: 'Last 7 Days',
                calculate: () => this.getLastNDays(7)
            },
            {
                label: 'Last 30 Days',
                calculate: () => this.getLastNDays(30)
            },
            {
                label: 'Last 90 Days',
                calculate: () => this.getLastNDays(90)
            },
            {
                label: 'Month to Date',
                calculate: () => this.getMonthToDate()
            },
            {
                label: 'Year to Date',
                calculate: () => this.getYearToDate()
            }
        ];
    }

    private static getLastNDays(days: number): DateRange {
        const toDate = new Date();
        toDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(toDate);
        fromDate.setDate(toDate.getDate() - days);
        return { fromDate, toDate };
    }

    private static getMonthToDate(): DateRange {
        const toDate = new Date();
        toDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(toDate.getFullYear(), toDate.getMonth(), 1);
        return { fromDate, toDate };
    }

    private static getYearToDate(): DateRange {
        const toDate = new Date();
        toDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(toDate.getFullYear(), 0, 1);
        return { fromDate, toDate };
    }
}
