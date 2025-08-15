import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Eye, EyeOff } from "lucide-react";

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(2, "First name must be at least 2 characters").optional().or(z.literal("")),
  lastName: z.string().min(2, "Last name must be at least 2 characters").optional().or(z.literal("")),
  role: z.enum(["student", "parent", "driver"]),
  childId: z.string().optional().or(z.literal("")),
  childName: z.string().optional().or(z.literal("")),
});

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      role: "student",
      childId: "",
      childName: "",
    },
  });

  const watchRole = form.watch("role");

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsLoading(true);
      
      if (isLogin) {
        console.log("Attempting login with:", values.email);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (error) {
          console.error("Login error:", error);
          throw error;
        }
        
        console.log("Login successful:", data.user?.id);
        toast({
          title: "Success",
          description: "You have been logged in successfully",
        });
        
      } else {
        console.log("Attempting signup with:", values.email, values.role);
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            data: {
              first_name: values.firstName || "",
              last_name: values.lastName || "",
              role: values.role,
              child_id: values.childId || "",
              child_name: values.childName || "",
            },
          },
        });

        if (error) {
          console.error("Signup error:", error);
          throw error;
        }

        console.log("Signup response:", data);
        
        // Create profile record manually to ensure it exists
        if (data.user) {
          try {
            const { error: profileError } = await supabase
              .from("profiles")
              .insert({
                id: data.user.id,
                role: values.role,
                first_name: values.firstName || null,
                last_name: values.lastName || null
              });
              
            if (profileError) {
              console.error("Profile creation error:", profileError);
            }
          } catch (profileCreateError) {
            console.error("Failed to create profile:", profileCreateError);
          }
        }
        
        toast({
          title: "Account Created",
          description: "Your account has been created. You can now sign in.",
        });
        
        // Switch to login view after successful signup
        setIsLogin(true);
        form.reset({
          email: values.email,
          password: "",
          firstName: "",
          lastName: "",
          role: "student",
          childId: "",
          childName: "",
        });
        return;
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      toast({
        title: "Error",
        description: error.message || "Authentication failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto space-y-6 p-6 bg-white rounded-lg shadow-lg">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">School Bus Beacon</h1>
        <p className="text-gray-500">{isLogin ? "Welcome back" : "Create an account"}</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Password" 
                      {...field} 
                    />
                  </FormControl>
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="icon"
                    className="absolute right-0 top-0 h-10 w-10" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {!isLogin && (
            <>
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="First Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Last Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="driver">Driver</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {watchRole === "parent" && (
                <>
                  <FormField
                    control={form.control}
                    name="childId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Child's ID Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter 8-character Child ID" {...field} />
                        </FormControl>
                        <p className="text-xs text-gray-500 mt-1">
                          Ask your child for their ID number displayed in their student dashboard or profile
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="childName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Child's Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Child Full Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : isLogin ? "Sign In" : "Sign Up"}
          </Button>
        </form>
      </Form>

      <div className="text-center">
        <Button
          variant="link"
          className="text-sm"
          onClick={() => {
            setIsLogin(!isLogin);
            form.reset();
          }}
        >
          {isLogin
            ? "Don't have an account? Sign up"
            : "Already have an account? Sign in"}
        </Button>
      </div>
    </div>
  );
}
