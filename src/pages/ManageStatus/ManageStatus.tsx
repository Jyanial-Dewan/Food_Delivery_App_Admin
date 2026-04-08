import { useSocketContext } from "@/context/SocketContext";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { boxColors } from "@/data/boxColors";
import { NODE_URL, nodeApi } from "@/api/Api";
import { useState } from "react";
import { useGlobalContext } from "@/context/Global/GlobalContext";
import { postData } from "@/utility/utility";
import Spinner from "@/components/Spinner/Spinner";

const statusSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  color: z.string().min(1),
  position: z.number(),
  available_for: z.enum(["DELIVERY", "OWNER"]),
});

// const defaultStatuses = [
//   {
//     code: "",
//     label: "",
//     color: boxColors[0].value,
//     position: 1,
//     available_for: "OWNER",
//   },
// ];

const formSchema = z.object({
  columns_per_row: z.number(),
  statuses: z.array(statusSchema),
});

type FormValues = z.infer<typeof formSchema>;

const ManageStatus = () => {
  const [isSaving, setIsSaving] = useState(false);
  const { token } = useGlobalContext();
  const { orderStatus, setReloadController } = useSocketContext();
  const { control, register, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      columns_per_row: orderStatus?.columns_per_row ?? 1,
      statuses: orderStatus?.status_names?.map((s) => ({
        ...s,
        available_for: s.available_for === "OWNER" ? "OWNER" : "DELIVERY",
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "statuses",
  });

  const onSubmit = async (data: FormValues) => {
    console.log("click");
    const params = {
      baseURL: NODE_URL,
      url: nodeApi.OrderStatuses,
      setLoading: setIsSaving,
      payload: {
        vendor_id: token?.user_id,
        status_names: data.statuses,
        columns_per_row: Number(data.columns_per_row),
      },
      isToast: true,
      //   isConsole?: boolean;
      //   accessToken?: string;
    };
    console.log(params);
    const res = await postData(params);
    if (res.status === 201) {
      setReloadController((prev) => prev + 1);
    }
  };

  const watchedStatuses = useWatch({
    control,
    name: "statuses",
  });

  const sortedIndexes = fields
    .map((_, index) => index)
    .sort(
      (a, b) =>
        (watchedStatuses?.[a]?.position ?? 0) -
        (watchedStatuses?.[b]?.position ?? 0),
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex flex-col w-40">
        <label className="text-sm font-medium mb-1">Cards Per Row</label>
        <input
          type="number"
          {...register("columns_per_row", {
            valueAsNumber: true,
          })}
          className="border rounded px-3 py-2"
        />
      </div>
      {sortedIndexes.map((originalIndex) => {
        const field = fields[originalIndex];
        const selectedColor = watchedStatuses?.[originalIndex]?.color;

        return (
          <div
            key={field.id}
            className="flex items-end justify-between w-[100%] gap-4"
          >
            {/* CODE */}
            <div className="flex flex-col grow">
              <label className="text-sm font-medium mb-1">Code</label>
              <input
                {...register(`statuses.${originalIndex}.code`)}
                className="border rounded px-3 py-2"
              />
            </div>

            {/* LABEL */}
            <div className="flex flex-col grow">
              <label className="text-sm font-medium mb-1">Label</label>
              <input
                {...register(`statuses.${originalIndex}.label`)}
                className="border rounded px-3 py-2"
              />
            </div>

            {/* COLOR SELECT */}
            <div className="flex flex-col grow">
              <label className="text-sm font-medium mb-1">Color</label>
              <select
                {...register(`statuses.${originalIndex}.color`)}
                className="border rounded px-3 py-2"
              >
                {boxColors.map((color) => (
                  <option
                    style={{
                      backgroundColor: color.value,
                      height: 16,
                      width: 16,
                      borderRadius: 8,
                    }}
                    key={color.id}
                    value={color.value}
                  >
                    {color.value}
                  </option>
                ))}
              </select>
            </div>

            {/* COLOR PREVIEW */}
            <div
              className="w-10 h-10 rounded-md border"
              style={{ backgroundColor: selectedColor }}
            />

            <div className="flex flex-col w-16">
              <label className="text-sm font-medium mb-1">Positon</label>
              <input
                type="number"
                {...register(`statuses.${originalIndex}.position`, {
                  valueAsNumber: true,
                })}
                className="border rounded px-3 py-2"
              />
            </div>

            <div className="flex flex-col grow">
              <label className="text-sm font-medium mb-1">Available For</label>
              <select
                {...register(`statuses.${originalIndex}.available_for`)}
                className="border rounded px-3 py-2"
              >
                <option value="DELIVERY">DELIVERY</option>
                <option value="OWNER">OWNER</option>
              </select>
            </div>

            {/* DELETE BUTTON */}
            <button
              type="button"
              onClick={() => remove(originalIndex)}
              className="bg-red-500 text-white px-3 py-2 rounded"
            >
              Delete
            </button>
          </div>
        );
      })}

      {/* ADD BUTTON */}
      <button
        type="button"
        onClick={() =>
          append({
            code: "",
            label: "",
            color: boxColors[0].value,
            position: fields.length + 1,
            available_for: "OWNER",
          })
        }
        className="bg-blue-600 text-white px-4 py-2 rounded mr-4"
      >
        Add Status
      </button>

      {/* SAVE */}
      <button
        type="submit"
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        {isSaving ? <Spinner color="white" size="20" /> : "Save"}
      </button>
    </form>
  );
};

export default ManageStatus;
