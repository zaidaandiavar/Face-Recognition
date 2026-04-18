package PBO_AI.demo.model;

import jakarta.persistence.*;

@Entity
public class Mahasiswa {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nim;
    private String nama;

    @Column(columnDefinition = "TEXT")
    private String faceDescriptor;

public Long getId(){
    return id;
}
public void setId(Long id){
    this.id = id;
}

public String getNim(){
    return nim;
}
public void setNim(String nim){
    this.nim = nim;
}
public String getnama(){
    return nama;
}
public void setnama(String nama){
    this.nama = nama;
}
public String getFaceDescriptor(){
    return faceDescriptor;
}
public void setFaceDescriptor(String faceDescriptor){
    this.faceDescriptor = faceDescriptor;
}
}
