namespace RestaurantPOS.Models
{
    public class Chef
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public required string Speciality { get; set; }
        public required string Phone { get; set; }
        public string Status { get; set; } = "Active";
    }
}
