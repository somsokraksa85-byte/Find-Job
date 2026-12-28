<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    private const CARD = ['id', 'title', 'summary', 'cover', 'published_at'];

    /** The articles for visitors, without their long text */
    public function index(Request $request)
    {
        $size = min(max($request->integer('per_page', 9), 1), 24);

        return response()->json(['success' => true, 'data' => Article::shown()->select(self::CARD)->paginate($size)]);
    }

    /** One article, and 3 others to read next */
    public function show(int $id)
    {
        $article = Article::shown()->find($id);
        if (!$article) {
            return response()->json(['success' => false, 'message' => 'Article not found'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $article,
            'more' => Article::shown()->whereKeyNot($id)->take(3)->get(self::CARD),
        ]);
    }

    /** Everything, for the admin */
    public function all()
    {
        return response()->json(['success' => true, 'data' => Article::latest()->latest('id')->get()]);
    }

    public function store(Request $request)
    {
        return response()->json(['success' => true, 'data' => $this->save(new Article(), $request)], 201);
    }

    public function update(Request $request, int $id)
    {
        return response()->json(['success' => true, 'data' => $this->save(Article::findOrFail($id), $request)]);
    }

    public function destroy(int $id)
    {
        Article::findOrFail($id)->delete();

        return response()->json(['success' => true, 'message' => 'Article deleted']);
    }

    /** A change may name only some fields. A new article needs all the texts. */
    private function save(Article $article, Request $request): Article
    {
        $needed = $article->exists ? 'sometimes|required' : 'required';
        $values = $request->validate([
            'title' => "$needed|string|max:150",
            'summary' => "$needed|string|max:300",
            'body' => "$needed|string|max:20000",
            'status' => "$needed|in:published,draft",
            'cover' => 'nullable|image|mimes:jpeg,jpg,png,webp|max:5120',
            'remove_cover' => 'sometimes|boolean',
        ]);
        unset($values['cover'], $values['remove_cover']);

        if ($request->hasFile('cover')) {
            $values['cover'] = $request->file('cover')->store('articles', 'public');
            abort_unless($values['cover'], 503, 'The picture could not be saved');
        } elseif ($request->boolean('remove_cover')) {
            $values['cover'] = null;
        }
        $article->fill($values)->save();

        return $article->fresh();
    }
}
