using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Models;
using RestaurantPos.Models;

namespace RestaurantPOS.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, string>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // POS Tables
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<PaymentMethod> PaymentMethods { get; set; }
        public DbSet<Expense> Expenses { get; set; }
        public DbSet<ExpenseType> ExpenseTypes { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Modifier> Modifiers { get; set; }
        public DbSet<FoodItem> FoodItems { get; set; }
        public DbSet<Ingredient> Ingredients { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<Chef> Chefs { get; set; }
        public DbSet<ServiceTable> ServiceTables { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ---------------- Identity relationships ----------------
            modelBuilder.Entity<IdentityUserRole<string>>()
                .HasKey(ur => new { ur.UserId, ur.RoleId });

            modelBuilder.Entity<IdentityUserRole<string>>()
                .HasOne<ApplicationUser>()
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId);

            modelBuilder.Entity<IdentityUserRole<string>>()
                .HasOne<ApplicationRole>()
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId);

            // ---------------- Order relationships ----------------
            modelBuilder.Entity<Order>()
                .HasMany(o => o.OrderItems)
                .WithOne(oi => oi.Order)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---------------- RolePermission relationships ----------------
            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Role)
                .WithMany(r => r.RolePermissions)
                .HasForeignKey(rp => rp.RoleId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(rp => rp.PermissionId)
                .OnDelete(DeleteBehavior.Cascade);

            // ---------------- Unique indexes ----------------
            modelBuilder.Entity<Category>().HasIndex(c => c.Name).IsUnique();
            modelBuilder.Entity<Product>().HasIndex(p => p.Name).IsUnique();
            modelBuilder.Entity<FoodItem>().HasIndex(f => f.Name).IsUnique();

            // ---------------- Seed Data ----------------
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, Name = "Beverages", Description = "Drinks", Status = true, Image = "beverages.jpg" },
                new Category { Id = 2, Name = "Snacks", Description = "Light snacks", Status = true, Image = "snacks.jpg" }
            );

            modelBuilder.Entity<Product>().HasData(
                new Product { Id = 1, Name = "Coke", Price = 1.5m, ImageUrl = "coke.jpg", CategoryId = 1 },
                new Product { Id = 2, Name = "Pepsi", Price = 1.5m, ImageUrl = "pepsi.jpg", CategoryId = 1 },
                new Product { Id = 3, Name = "French Fries", Price = 3.0m, ImageUrl = "fries.jpg", CategoryId = 2 },
                new Product { Id = 4, Name = "Burger", Price = 5.0m, ImageUrl = "burger.jpg", CategoryId = 3 },
                new Product { Id = 5, Name = "Pizza", Price = 8.0m, ImageUrl = "pizza.jpg", CategoryId = 3 }
            );

            modelBuilder.Entity<PaymentMethod>().HasData(
                new PaymentMethod { Id = 1, Name = "Cash" },
                new PaymentMethod { Id = 2, Name = "Credit Card" }
            );

            modelBuilder.Entity<ExpenseType>().HasData(
                new ExpenseType { Id = 1, Name = "Utilities" },
                new ExpenseType { Id = 2, Name = "Supplies" }
            );
        }
    }
}
