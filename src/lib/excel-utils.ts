import * as XLSX from 'xlsx';
import { Note, Todo, LinkItem } from './store';

export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    location?: string;
}

export const exportToExcel = (
    notes: Note[],
    todos: Todo[],
    links: LinkItem[],
    calendarEvents: any[]
) => {
    const wb = XLSX.utils.book_new();

    // Notes Sheet
    const notesData = notes.map(n => ({
        Title: n.title,
        Content: n.content,
        Created: n.createdAt,
        Updated: n.updatedAt,
    }));
    const notesSheet = XLSX.utils.json_to_sheet(notesData);
    XLSX.utils.book_append_sheet(wb, notesSheet, "Notes");

    // Todos Sheet
    const todosData = todos.map(t => ({
        Task: t.text,
        Status: t.isCompleted ? "Completed" : "Pending",
        Critical: t.isCritical ? "Yes" : "No",
        Deadline: t.deadline || "",
        Created: t.createdAt,
    }));
    const todosSheet = XLSX.utils.json_to_sheet(todosData);
    XLSX.utils.book_append_sheet(wb, todosSheet, "To-Dos");

    // Links Sheet
    const linksData = links.map(l => ({
        Title: l.title,
        URL: l.url,
        Description: l.description,
        Created: l.createdAt,
    }));
    const linksSheet = XLSX.utils.json_to_sheet(linksData);
    XLSX.utils.book_append_sheet(wb, linksSheet, "Links");

    // Calendar Events Sheet
    const calendarData = calendarEvents.map(e => ({
        Title: e.title || e.subject || "",
        Start: e.start || e.startTime || "",
        End: e.end || e.endTime || "",
        Location: e.location || "",
    }));
    const calendarSheet = XLSX.utils.json_to_sheet(calendarData);
    XLSX.utils.book_append_sheet(wb, calendarSheet, "Calendar");

    // Generate and download
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(data);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `notes_export_${new Date().toISOString().split('T')[0]}.xlsx`);

    // Append to body to ensure it works in all browsers
    document.body.appendChild(link);
    link.click();

    // Cleanup
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 100);
};

export const parseExcelImport = async (file: File): Promise<{ todos: Partial<Todo>[], links: Partial<LinkItem>[] }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });

                const importedData: { todos: Partial<Todo>[], links: Partial<LinkItem>[] } = {
                    todos: [],
                    links: []
                };

                // Parse Todos
                if (workbook.SheetNames.includes("To-Dos")) {
                    const sheet = workbook.Sheets["To-Dos"];
                    const json = XLSX.utils.sheet_to_json(sheet) as any[];
                    importedData.todos = json.map(row => ({
                        text: row.Task || row.text || "",
                        isCompleted: row.Status === "Completed" || row.isCompleted === true,
                        isCritical: row.Critical === "Yes" || row.isCritical === true,
                        deadline: row.Deadline || row.deadline || undefined,
                    })).filter(t => t.text);
                }

                // Parse Links
                if (workbook.SheetNames.includes("Links")) {
                    const sheet = workbook.Sheets["Links"];
                    const json = XLSX.utils.sheet_to_json(sheet) as any[];
                    importedData.links = json.map(row => ({
                        title: row.Title || row.title || "",
                        url: row.URL || row.url || "",
                        description: row.Description || row.description || "",
                    })).filter(l => l.url);
                }

                resolve(importedData);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
};
