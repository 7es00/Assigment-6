 Part 1: ERD Diagram - Musicana Records

 Entities

Musician: ID, name, address (street, city), phone number  
Instrument: name (unique), musical key (e.g. C, B-flat, E-flat)  
Album: album identifier, title (unique), copyright date  
Song: title (unique), author  

- Relationships

- Musician – Instrument: Many-to-Many (musician plays many instruments, instrument played by many musicians)
- Album – Song: One-to-Many (album has many songs, song on one album only)
- Song – Musician: Many-to-Many (song performed by one or more musicians, musician performs many songs)
- Musician (Producer) – Album: One-to-Many (each album has one producer; producer can produce many albums)

- Tables (Relational Schema)

1. Musician (ID, name, street, city, phone)
2. Instrument (name, musicalKey)
3. Album (albumID, title, copyrightDate, producerID → Musician)
4. Song (title, author, albumID → Album)
5. MusicianInstrument (musicianID, instrumentName) — junction table
6. SongMusician (songTitle, musicianID) — junction table
