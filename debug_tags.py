from database import get_collection, close_connection
c = get_collection()

total = c.count_documents({})
with_tags = c.count_documents({"tags": {"$exists": True, "$ne": []}})
empty_tags = c.count_documents({"$or": [{"tags": {"$exists": False}}, {"tags": []}]})

print(f"Total: {total}")
print(f"With tags: {with_tags}")
print(f"Empty tags: {empty_tags}")

sample_with = c.find_one({"tags": {"$ne": []}})
if sample_with:
    print(f"Sample WITH tags: {sample_with['title']} -> {sample_with['tags'][:5]}")

sample_without = c.find_one({"tags": []})
if sample_without:
    print(f"Sample NO tags: {sample_without['title']} -> company: {sample_without['company']}")

backend_tags = ["backend", "python", "node", "java", "golang", "ruby", "django", "flask", "express"]
query = {"tags": {"$elemMatch": {"$regex": "|".join(backend_tags), "$options": "i"}}}
backend_count = c.count_documents(query)
print(f"Backend Developer matches: {backend_count}")

close_connection()
