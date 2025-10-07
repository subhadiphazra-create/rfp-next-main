import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shadcn/ui/dialog";
import { Button } from "@/shadcn/ui/button";
import { Input } from "@/shadcn/ui/input";
import { Textarea } from "@/shadcn/ui/textarea";
import { Label } from "@/shadcn/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/shadcn/ui/select";
import { toast } from "sonner";
import { editContractData } from "@/app/(protected)/(apps)/tender-management/_utils/buyer/my-rfps/edit-contract-data";
import { getBidById } from "@/app/(protected)/(apps)/tender-management/_utils/buyer/my-rfps/rfp-details-page/get-bid-list";

// Zod Schema (All fields optional for partial save)
const schema = z.object({
  finalAgreedPrice: z.string().optional(),
  finalDeliveryDate: z.string().optional(),
  finalPaymentTerms: z.string().optional(),
  contractStartDate: z.string().optional(),
  contractEndDate: z.string().optional(),
  penaltyClauses: z.string().optional(),
  warranties: z.string().optional(),
  additionalNotes: z.string().optional(),
  attachments: z.any().optional(),
  approvalStatus: z.enum(["Pending", "Approved", "Rejected"]).optional(),
});

type FormDataSchema = z.infer<typeof schema>;

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  bidId: string | null;
}

export default function ContractModal({ isOpen, onClose, bidId }: ModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormDataSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      finalAgreedPrice: "",
      finalDeliveryDate: "",
      finalPaymentTerms: "",
      contractStartDate: "",
      contractEndDate: "",
      penaltyClauses: "",
      warranties: "",
      additionalNotes: "",
      attachments: null,
      approvalStatus: "Pending",
    },
  });

  // Watch all form values
  const formData = watch();

  // Check if all fields are filled (exclude attachments and approvalStatus from required check)
  const isComplete = Object.entries(formData).every(([key, value]) => {
    if (key === "attachments" || key === "approvalStatus") return true;
    return value !== "" && value !== undefined && value !== null;
  });

  const onSubmit = async (data: FormDataSchema) => {
    console.log("Form submitted with data:", {
      ...data,
      contractFinalizedFlag: isComplete,
    });
    setIsLoading(true);

    try {
      await editContractData(bidId, {
        ...data,
        contractFinalizedFlag: isComplete,
      });
      toast.success("Contract details saved successfully");
      onClose();
      reset(); // Reset form after successful submission
    } catch (error) {
      console.error("Error saving contract data:", error);
      toast.error("Failed to save contract data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (bidId && isOpen) {
        setIsLoading(true);
        try {
          const formData: any = await getBidById(bidId);
          console.log("Fetched Data:", formData);

          const acceptedOffer = formData.offers?.find(
            (item: any) => item.status === "Accepted"
          );

          if (acceptedOffer) {
            console.log("Accepted Offer:", acceptedOffer);
            setValue(
              "finalAgreedPrice",
              acceptedOffer.amount?.toString() || ""
            );
          }

          // Populate form fields with fetched contract data if it exists
          if (formData.contractData) {
            Object.entries(formData.contractData).forEach(([key, value]) => {
              if (
                key in schema.shape &&
                value !== null &&
                value !== undefined
              ) {
                setValue(key as keyof FormDataSchema, value as any);
              }
            });
          }
        } catch (error) {
          console.error("Error fetching bid data:", error);
          toast.error("Failed to load contract data");
        } finally {
          setIsLoading(false);
        }
      } else if (isOpen) {
        // Reset form when dialog opens without a bid ID
        reset();
      }
    };

    fetchData();
  }, [bidId, isOpen, setValue, reset]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contract Finalization</DialogTitle>
        </DialogHeader>

        {/* Use handleSubmit properly */}
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          {/* First Row */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="finalAgreedPrice">Final Agreed Price *</Label>
              <Input
                id="finalAgreedPrice"
                type="number"
                step="0.01"
                {...register("finalAgreedPrice")}
              />
              {errors.finalAgreedPrice && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.finalAgreedPrice.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="finalDeliveryDate">Final Delivery Date *</Label>
              <Input
                id="finalDeliveryDate"
                type="date"
                {...register("finalDeliveryDate")}
              />
              {errors.finalDeliveryDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.finalDeliveryDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="finalPaymentTerms">Final Payment Terms *</Label>
              <Input
                id="finalPaymentTerms"
                {...register("finalPaymentTerms")}
              />
              {errors.finalPaymentTerms && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.finalPaymentTerms.message}
                </p>
              )}
            </div>
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="contractStartDate">Contract Start Date *</Label>
              <Input
                id="contractStartDate"
                type="date"
                {...register("contractStartDate")}
              />
              {errors.contractStartDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.contractStartDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="contractEndDate">Contract End Date *</Label>
              <Input
                id="contractEndDate"
                type="date"
                {...register("contractEndDate")}
              />
              {errors.contractEndDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.contractEndDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="approvalStatus">Approval Status</Label>
              <Select
                onValueChange={(value) =>
                  setValue(
                    "approvalStatus",
                    value as "Pending" | "Approved" | "Rejected"
                  )
                }
                value={watch("approvalStatus")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Text Areas */}
          <div>
            <Label htmlFor="penaltyClauses">Penalty Clauses *</Label>
            <Textarea
              id="penaltyClauses"
              {...register("penaltyClauses")}
              rows={3}
            />
            {errors.penaltyClauses && (
              <p className="text-red-500 text-sm mt-1">
                {errors.penaltyClauses.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="warranties">Warranties & Guarantees *</Label>
            <Textarea id="warranties" {...register("warranties")} rows={3} />
            {errors.warranties && (
              <p className="text-red-500 text-sm mt-1">
                {errors.warranties.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="additionalNotes">Additional Notes *</Label>
            <Textarea
              id="additionalNotes"
              {...register("additionalNotes")}
              rows={3}
            />
            {errors.additionalNotes && (
              <p className="text-red-500 text-sm mt-1">
                {errors.additionalNotes.message}
              </p>
            )}
          </div>

          {/* File Upload */}
          <div>
            <Label htmlFor="attachments">
              Attachments (Final Contract Document)
            </Label>
            <Input
              id="attachments"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setValue("attachments", file);
              }}
            />
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Contract"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
