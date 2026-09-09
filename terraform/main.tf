resource "aws_instance" "careercraft" {
  ami = var.ami_id
  instance_type = var.instance_type
  key_name = var.key_name
  vpc_security_group_ids = [aws_security_group.careercraft.id]
  user_data = file("${path.module}/user-data.sh")
  tags = { Name = "careercraft" }
}
