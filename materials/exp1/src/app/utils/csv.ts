const convertToCSV = (objArray: any) => {
  const array = typeof objArray !== "object" ? JSON.parse(objArray) : objArray;
  let str =
    `${Object.keys(array[0])
      .map((value) => `"${value}"`)
      .join(",")}` + "\r\n";

  return array.reduce(
    (str: string, next: { [s: string]: unknown } | ArrayLike<unknown>) => {
      str +=
        `${Object.values(next)
          .map((value) => `"${value}"`)
          .join(",")}` + "\r\n";
      return str;
    },
    str
  );
};

export default function downloadCSV(array: Response[]) {
  const csv = convertToCSV(array);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });

  return blob;
}
