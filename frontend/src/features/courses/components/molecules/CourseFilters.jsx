import { useId } from "react";

export default function CourseFilters({ categories, value, onChange }) {
    const selectId = useId();

    return (
        <div>
            <label htmlFor={selectId}>Category</label>
            <select
                id={selectId}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                <option value="">All categories</option>
                {categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                        {category.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
