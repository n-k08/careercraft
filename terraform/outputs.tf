output "public_ip" { value = aws_instance.careercraft.public_ip }
output "ssh_command" { value = "ssh ubuntu@${aws_instance.careercraft.public_ip}" }
